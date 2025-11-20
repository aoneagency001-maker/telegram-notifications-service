/**
 * Visitor Message Formatter
 * Форматирование сообщений о посетителях для Telegram
 */

import { escapeHtml } from "./telegram";

// Re-export для удобства
export { escapeHtml };

export interface VisitorData {
  id: string;
  city: string;
  country: string;
  ip: string;
  device: string;
  os: string;
  browser: string;
  screen_resolution: string;
  referrer: string | null;
  utm_source: string | null;
  utm_medium?: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content?: string | null;
  page: string;
  timestamp: string;
  isFirstVisit?: boolean;
  metrikaData?: {
    trafficType: "paid" | "organic";
    source?: string;
    referer?: string;
    searchQuery?: string;
    searchEngine?: string;
  } | null;
}

/**
 * Форматирует данные посетителя в сообщение для Telegram
 * @param visitorData - Данные посетителя
 * @param isNew - Новый посетитель или повторный
 * @returns Отформатированное сообщение
 */
export function formatVisitorMessage(visitorData: VisitorData, isNew: boolean): string {
  const visitType = isNew ? "🆕 <b>Новый посетитель</b>" : "🔄 <b>Повторный визит</b>";

  // Определяем тип источника трафика
  const metrikaData = visitorData.metrikaData;

  const isPaidTraffic =
    metrikaData?.trafficType === "paid" ||
    (visitorData.utm_source &&
      (visitorData.utm_source.includes("yandex") || visitorData.utm_source.includes("google")));

  const isOrganicTraffic =
    metrikaData?.trafficType === "organic" ||
    (!visitorData.utm_source &&
      visitorData.referrer &&
      (visitorData.referrer.includes("google.com") || visitorData.referrer.includes("yandex.ru")));

  // Получаем source из metrikaData (может быть в source или referer)
  const metrikaSource = metrikaData?.source || metrikaData?.referer;

  const trafficType = isPaidTraffic
    ? "💰 Платная реклама"
    : isOrganicTraffic
      ? "🔍 Органический поиск (SEO)"
      : "🌐 Прямой заход / Другое";

  // Формируем информацию об источнике (только важное)
  let sourceInfo = "";
  if (isPaidTraffic) {
    if (visitorData.utm_campaign) {
      sourceInfo += `📋 Кампания: ${visitorData.utm_campaign}\n`;
    }
    if (visitorData.utm_term) {
      sourceInfo += `🔑 Ключевое слово: ${visitorData.utm_term}\n`;
    }
    if (metrikaSource) {
      sourceInfo += `📢 Источник: ${metrikaSource}`;
    } else if (visitorData.referrer) {
      sourceInfo += `🔗 ${visitorData.referrer}`;
    }
  } else if (isOrganicTraffic) {
    const searchEngine =
      metrikaData?.searchEngine ||
      (visitorData.referrer?.includes("google")
        ? "Google"
        : visitorData.referrer?.includes("yandex")
          ? "Yandex"
          : "Другая");
    sourceInfo += `🔍 ${searchEngine}`;
    if (metrikaData?.searchQuery) {
      sourceInfo += `\n🔎 Запрос: ${metrikaData.searchQuery}`;
    }
  } else {
    sourceInfo = visitorData.referrer || "Прямой заход";
  }

  // Формируем информацию об устройстве (обязательно)
  const deviceType =
    visitorData.device === "mobile"
      ? "📱 Мобильное"
      : visitorData.device === "tablet"
        ? "📱 Планшет"
        : "🖥️ Десктоп";

  const deviceInfo = `${deviceType}\n🖥️ ОС: ${visitorData.os}\n🌍 Браузер: ${visitorData.browser}\n📱 Разрешение: ${visitorData.screen_resolution}`;

  // Формируем информацию об источнике с UTM-метками (обязательно)
  let utmInfo = "";
  const hasUtm =
    visitorData.utm_source ||
    visitorData.utm_medium ||
    visitorData.utm_campaign ||
    visitorData.utm_term ||
    visitorData.utm_content;

  if (hasUtm) {
    if (visitorData.utm_source) {
      utmInfo += `📊 Source: ${visitorData.utm_source}\n`;
    }
    if (visitorData.utm_medium) {
      utmInfo += `📢 Medium: ${visitorData.utm_medium}\n`;
    }
    if (visitorData.utm_campaign) {
      utmInfo += `📋 Campaign: ${visitorData.utm_campaign}\n`;
    }
    if (visitorData.utm_term) {
      utmInfo += `🔑 Term: ${visitorData.utm_term}\n`;
    }
    if (visitorData.utm_content) {
      utmInfo += `📝 Content: ${visitorData.utm_content}\n`;
    }
  }

  // Если нет UTM, показываем referrer или прямой заход
  if (!hasUtm) {
    if (visitorData.referrer) {
      utmInfo = `🔗 Referrer: ${visitorData.referrer}\n`;
    } else {
      utmInfo = "🔗 Прямой заход\n";
    }
  }

  // Полное сообщение с обязательными полями
  const message = `
${visitType}

👤 <b>Информация:</b>
📍 Местоположение: ${visitorData.city}, ${visitorData.country}
🌐 IP: ${visitorData.ip}

💻 <b>Устройство:</b>
${deviceInfo}

🔗 <b>Источник трафика:</b>
${trafficType}
${utmInfo}${sourceInfo ? `${sourceInfo}\n` : ""}

📄 <b>Поведение:</b>
📖 Страница: ${visitorData.page}
⏱ Время визита: ${new Date(visitorData.timestamp).toLocaleString("ru-RU", { timeZone: "Asia/Almaty" })}
${visitorData.isFirstVisit ? "" : "\n🔄 Это повторное посещение в этой сессии"}
  `.trim();

  return message;
}

/**
 * Форматирование сообщения о новой заявке с формы контактов
 */
export function formatContactMessage(data: {
  name: string;
  email: string;
  message: string;
  phone?: string;
}): string {
  return `
🆕 <b>Новая заявка с сайта!</b>

👤 <b>Имя:</b> ${escapeHtml(data.name)}
📧 <b>Email:</b> ${escapeHtml(data.email)}
${data.phone ? `📞 <b>Телефон:</b> ${escapeHtml(data.phone)}\n` : ""}
💬 <b>Сообщение:</b>
${escapeHtml(data.message)}

📅 Дата: ${new Date().toLocaleString("ru-RU", { timeZone: "Asia/Almaty" })}
  `.trim();
}

/**
 * Форматирование сообщения о прохождении квиза
 */
export function formatQuizMessage(data: {
  name?: string;
  phone?: string;
  email?: string;
  answers: Record<string, unknown>;
  estimatedBudget?: string;
}): string {
  let message = "🎯 <b>Новый результат квиза!</b>\n\n";

  if (data.name) {
    message += `👤 <b>Имя:</b> ${escapeHtml(data.name)}\n`;
  }
  if (data.phone) {
    message += `📞 <b>Телефон:</b> ${escapeHtml(data.phone)}\n`;
  }
  if (data.email) {
    message += `📧 <b>Email:</b> ${escapeHtml(data.email)}\n`;
  }

  message += "\n<b>Ответы:</b>\n";
  for (const [question, answer] of Object.entries(data.answers)) {
    message += `• ${escapeHtml(question)}: ${escapeHtml(String(answer))}\n`;
  }

  if (data.estimatedBudget) {
    message += `\n💰 <b>Примерный бюджет:</b> ${escapeHtml(data.estimatedBudget)}`;
  }

  message += `\n\n📅 Дата: ${new Date().toLocaleString("ru-RU", { timeZone: "Asia/Almaty" })}`;

  return message.trim();
}

