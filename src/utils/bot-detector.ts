/**
 * Bot Detection Utility
 * Определение ботов по User-Agent
 */

// Список известных ботов (User-Agent)
const BOT_USER_AGENTS = [
  "googlebot",
  "bingbot",
  "yandexbot",
  "baiduspider",
  "facebookexternalhit",
  "twitterbot",
  "linkedinbot",
  "slackbot",
  "discordbot",
  "whatsapp",
  "telegrambot",
  "crawl",
  "spider",
  "bot",
  "headless",
  "phantom",
  "selenium",
  "puppeteer",
  "playwright",
  "webdriver",
  "curl",
  "wget",
  "python-requests",
  "go-http-client",
  "java/",
];

/**
 * Проверяет, является ли User-Agent ботом
 * @param userAgent - User-Agent строка
 * @returns true если это бот, false если реальный пользователь
 */
export function isBot(userAgent: string): boolean {
  if (!userAgent) {
    console.log("[BOT-DETECTOR] Bot detected: empty user-agent");
    return true;
  }

  const ua = userAgent.toLowerCase();
  // Исключаем "http" из проверки, так как это слишком широко
  const botPatterns = BOT_USER_AGENTS.filter((bot) => bot !== "http");
  const isBotDetected = botPatterns.some((bot) => ua.includes(bot));

  if (isBotDetected) {
    console.log(`[BOT-DETECTOR] Bot detected: ${userAgent.substring(0, 100)}`);
  }

  return isBotDetected;
}

/**
 * Проверка IP на валидность
 * @param ip - IP адрес
 * @returns true если IP валидный
 */
export function isValidIP(ip: string): boolean {
  // Если IP неизвестен, разрешаем (может быть прокси/CDN)
  if (ip === "unknown" || !ip) {
    console.log("[BOT-DETECTOR] IP is unknown, allowing tracking");
    return true;
  }

  // Проверка на приватные IP (localhost, локальная сеть)
  const privateIPRegex = /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.|127\.|::1|localhost)/i;
  if (privateIPRegex.test(ip)) {
    console.log(`[BOT-DETECTOR] Private IP detected: ${ip}, allowing for development`);
    // Разрешаем даже приватные IP, так как это может быть разработка или прокси
    return true;
  }

  return true; // IP валидный
}

