/**
 * Tilda Webhook Handler
 * Обработчик для webhook от Tilda (лендинги)
 */

import { Request, Response } from "express";
import { sendToTelegram } from "../utils/telegram";
import { formatContactMessage, formatQuizMessage, escapeHtml } from "../utils/visitor-formatter";

/**
 * POST /tilda-webhook
 * Обрабатывает webhook от Tilda и отправляет уведомление в Telegram
 * 
 * Формат данных от Tilda может быть разным в зависимости от типа формы.
 * Поддерживаем:
 * - Контактные формы (name, email, phone, message)
 * - Квизы (name, phone, email, answers)
 * - Общие формы (любые поля)
 */
export async function handleTildaWebhook(req: Request, res: Response): Promise<void> {
  const requestId = Math.random().toString(36).substring(7);
  console.log(`[TILDA-${requestId}] 📥 New webhook request received`);

  try {
    const body = req.body;

    // Логируем входящие данные для отладки
    console.log(`[TILDA-${requestId}] Body:`, JSON.stringify(body, null, 2));

    // Проверяем наличие обязательных данных
    if (!body || Object.keys(body).length === 0) {
      console.error(`[TILDA-${requestId}] ❌ Empty request body`);
      res.status(400).json({ error: "Empty request body", requestId });
      return;
    }

    // Определяем тип формы по наличию полей
    const hasName = body.name || body.Name || body.Имя;
    const hasPhone = body.phone || body.Phone || body.Телефон || body.tel;
    const hasEmail = body.email || body.Email || body.Почта || body.mail;
    const hasMessage = body.message || body.Message || body.Сообщение || body.comment;
    const hasAnswers = body.answers || body.Answers || body.Ответы;

    // Формируем сообщение в зависимости от типа формы
    let message = "";

    if (hasAnswers || (hasName && hasPhone && !hasMessage)) {
      // Это квиз
      const quizData = {
        name: hasName ? String(hasName) : undefined,
        phone: hasPhone ? String(hasPhone) : undefined,
        email: hasEmail ? String(hasEmail) : undefined,
        answers: hasAnswers
          ? (typeof hasAnswers === "object" ? hasAnswers : { "Ответы": hasAnswers })
          : Object.fromEntries(
              Object.entries(body).filter(
                ([key]) =>
                  !["name", "Name", "Имя", "phone", "Phone", "Телефон", "tel", "email", "Email", "Почта", "mail"].includes(
                    key
                  )
              )
            ),
        estimatedBudget: body.budget || body.Budget || body.Бюджет || body.estimatedBudget,
      };

      message = formatQuizMessage(quizData);
    } else if (hasName && (hasEmail || hasPhone) && hasMessage) {
      // Это контактная форма
      const contactData = {
        name: String(hasName),
        email: hasEmail ? String(hasEmail) : "",
        phone: hasPhone ? String(hasPhone) : undefined,
        message: String(hasMessage),
      };

      message = formatContactMessage(contactData);
    } else {
      // Общая форма - форматируем все поля
      message = "📋 <b>Новая заявка с Tilda!</b>\n\n";

      if (hasName) {
        message += `👤 <b>Имя:</b> ${escapeHtml(String(hasName))}\n`;
      }
      if (hasPhone) {
        message += `📞 <b>Телефон:</b> ${escapeHtml(String(hasPhone))}\n`;
      }
      if (hasEmail) {
        message += `📧 <b>Email:</b> ${escapeHtml(String(hasEmail))}\n`;
      }
      if (hasMessage) {
        message += `💬 <b>Сообщение:</b>\n${escapeHtml(String(hasMessage))}\n`;
      }

      // Добавляем остальные поля
      const otherFields = Object.entries(body).filter(
        ([key]) =>
          !["name", "Name", "Имя", "phone", "Phone", "Телефон", "tel", "email", "Email", "Почта", "mail", "message", "Message", "Сообщение", "comment"].includes(
            key
          )
      );

      if (otherFields.length > 0) {
        message += "\n<b>Дополнительные данные:</b>\n";
        for (const [key, value] of otherFields) {
          message += `• ${escapeHtml(key)}: ${escapeHtml(String(value))}\n`;
        }
      }

      message += `\n📅 Дата: ${new Date().toLocaleString("ru-RU", { timeZone: "Asia/Almaty" })}`;
      message = message.trim();
    }

    // Отправляем в Telegram
    const hasToken = !!process.env.TELEGRAM_BOT_TOKEN;
    const hasChatId = !!process.env.TELEGRAM_CHAT_ID;

    if (!hasToken || !hasChatId) {
      console.error(`[TILDA-${requestId}] ⚠️ WARNING: Telegram credentials not configured!`);
      res.status(500).json({
        error: "Telegram credentials not configured",
        requestId,
      });
      return;
    }

    const telegramResult = await sendToTelegram(message);

    if (telegramResult.success) {
      console.log(`[TILDA-${requestId}] ✅ Notification sent successfully`);
      res.status(200).json({
        success: true,
        message: "Notification sent",
        requestId,
      });
    } else {
      console.error(`[TILDA-${requestId}] ❌ Failed to send notification:`, telegramResult.error);
      res.status(500).json({
        error: "Failed to send notification",
        details: telegramResult.error,
        requestId,
      });
    }
  } catch (error) {
    console.error(`[TILDA-${requestId}] ❌ Error processing webhook:`, error);
    if (error instanceof Error) {
      console.error(`[TILDA-${requestId}] Error message:`, error.message);
      console.error(`[TILDA-${requestId}] Error stack:`, error.stack);
    }
    res.status(500).json({
      error: "Internal error",
      requestId,
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

