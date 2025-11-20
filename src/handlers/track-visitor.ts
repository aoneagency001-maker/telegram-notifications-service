/**
 * Track Visitor Handler
 * Обработчик для отслеживания посетителей сайта
 */

import { Request, Response } from "express";
import { UAParser } from "ua-parser-js";
import { v4 as uuidv4 } from "uuid";
import { isBot, isValidIP } from "../utils/bot-detector";
import { getGeoLocation } from "../utils/geo-location";
import { sendToTelegram } from "../utils/telegram";
import { formatVisitorMessage, type VisitorData } from "../utils/visitor-formatter";

// In-memory storage для проверки новых посетителей (в production лучше использовать Redis или БД)
const visitorIPs = new Set<string>();

/**
 * Проверяет, был ли уже такой посетитель (по IP)
 * Возвращает true если это новый посетитель, false если повторный
 */
function isNewVisitor(ip: string): boolean {
  // Пропускаем проверку для неизвестных IP (CDN, прокси)
  if (ip === "unknown" || !ip || ip === "") {
    return true; // Считаем новым, если IP неизвестен
  }

  if (visitorIPs.has(ip)) {
    return false;
  }

  visitorIPs.add(ip);
  return true;
}

/**
 * Получает IP адрес из запроса
 */
function getClientIP(req: Request): string {
  return (
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
    (req.headers["x-real-ip"] as string) ||
    req.ip ||
    req.socket.remoteAddress ||
    "unknown"
  );
}

/**
 * POST /track-visitor
 * Отслеживает посетителя и отправляет уведомление в Telegram
 */
export async function handleTrackVisitor(req: Request, res: Response): Promise<void> {
  const requestId = Math.random().toString(36).substring(7);
  console.log(`[TRACK-${requestId}] 📥 New tracking request received`);

  try {
    const body = req.body as {
      page?: string;
      landingPage?: string;
      referrer?: string;
      screenResolution?: string;
      sessionId?: string;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      utmTerm?: string;
      utmContent?: string;
      isFirstVisit?: boolean;
    };

    // Получаем данные из заголовков
    const userAgent = req.headers["user-agent"] || "";
    const ip = getClientIP(req);

    console.log(`[TRACK-${requestId}] Page: ${body.page || "/"}`);
    console.log(`[TRACK-${requestId}] Session ID: ${body.sessionId || "none"}`);
    console.log(`[TRACK-${requestId}] IP: ${ip}`);
    console.log(`[TRACK-${requestId}] User-Agent: ${userAgent.substring(0, 100)}`);

    // 1. Проверка на бота
    if (isBot(userAgent)) {
      console.log(`[TRACK-${requestId}] ❌ Request rejected: bot detected`);
      res.status(200).json({ tracked: false, reason: "bot", requestId });
      return;
    }

    // 2. Проверка IP
    if (!isValidIP(ip)) {
      console.log(`[TRACK-${requestId}] ❌ Request rejected: invalid IP`);
      res.status(200).json({ tracked: false, reason: "invalid_ip", requestId });
      return;
    }

    console.log(`[TRACK-${requestId}] ✅ Request passed validation, processing...`);

    // 3. Получаем геолокацию
    const geoData = await getGeoLocation(ip);

    // 4. Парсим User-Agent
    const parser = new UAParser(userAgent);
    const uaResult = parser.getResult();

    // 5. Собираем данные посетителя
    const visitorData: VisitorData = {
      id: uuidv4(),
      // Basic info
      ip,
      city: geoData.city,
      country: geoData.country,

      // Device
      device: uaResult.device.type || "desktop",
      browser:
        uaResult.browser.name && uaResult.browser.version
          ? `${uaResult.browser.name} ${uaResult.browser.version}`
          : "Unknown",
      os:
        uaResult.os.name && uaResult.os.version
          ? `${uaResult.os.name} ${uaResult.os.version}`
          : "Unknown",
      screen_resolution: body.screenResolution || "unknown",

      // Traffic source
      referrer: body.referrer || null,
      utm_source: body.utmSource || null,
      utm_medium: body.utmMedium || null,
      utm_campaign: body.utmCampaign || null,
      utm_term: body.utmTerm || null,
      utm_content: body.utmContent || null,

      // Behavior
      page: body.page || "/",
      timestamp: new Date().toISOString(),
      isFirstVisit: body.isFirstVisit !== false,
      metrikaData: null, // Опционально, можно добавить интеграцию с Yandex.Metrika
    };

    // 6. Определяем, новый это посетитель или повторный
    const isNew = isNewVisitor(ip);

    // 7. Отправляем в Telegram
    const hasToken = !!process.env.TELEGRAM_BOT_TOKEN;
    const hasChatId = !!process.env.TELEGRAM_CHAT_ID;

    console.log(`[TRACK-${requestId}] Telegram credentials check:`, {
      hasToken,
      hasChatId,
      isFirstVisit: visitorData.isFirstVisit,
      willSendNotification: hasToken && hasChatId,
    });

    if (!hasToken || !hasChatId) {
      console.error(`[TRACK-${requestId}] ⚠️ WARNING: Telegram credentials not configured!`);
      console.error(
        `[TRACK-${requestId}] ⚠️ Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in environment variables`
      );
    } else {
      // Отправляем уведомление при каждом посещении
      console.log(
        `[TRACK-${requestId}] 📤 Sending Telegram notification (${visitorData.isFirstVisit ? "first visit" : "subsequent visit"})...`
      );

      const message = formatVisitorMessage(visitorData, isNew);
      const telegramResult = await sendToTelegram(message);

      if (telegramResult.success) {
        console.log(`[TRACK-${requestId}] ✅ Notification sent successfully for visitor: ${visitorData.id}`);
      } else {
        console.error(`[TRACK-${requestId}] ❌ Failed to send notification:`, telegramResult.error);
      }
    }

    console.log(`[TRACK-${requestId}] ✅ Visitor tracked successfully: ${visitorData.id}`);
    res.status(200).json({
      tracked: true,
      visitorId: visitorData.id,
      requestId,
    });
  } catch (error) {
    console.error(`[TRACK-${requestId}] ❌ Error tracking visitor:`, error);
    if (error instanceof Error) {
      console.error(`[TRACK-${requestId}] Error message:`, error.message);
      console.error(`[TRACK-${requestId}] Error stack:`, error.stack);
    }
    res.status(500).json({
      error: "Internal error",
      requestId,
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

