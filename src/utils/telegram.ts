/**
 * Telegram Bot Integration
 * Утилиты для отправки уведомлений в Telegram
 */

interface TelegramMessage {
  chat_id: string;
  text: string;
  parse_mode?: "HTML" | "Markdown";
}

/**
 * Отправка сообщения в Telegram
 * @param message - Текст сообщения
 * @param chatId - ID чата (опционально, берется из env)
 */
export async function sendToTelegram(
  message: string,
  chatId?: string
): Promise<{ success: boolean; error?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const defaultChatId = process.env.TELEGRAM_CHAT_ID;

  const targetChatId = chatId || defaultChatId;

  if (!botToken) {
    console.error("[TELEGRAM] TELEGRAM_BOT_TOKEN не установлен");
    return { success: false, error: "Bot token не настроен" };
  }

  if (!targetChatId) {
    console.error("[TELEGRAM] TELEGRAM_CHAT_ID не установлен");
    return { success: false, error: "Chat ID не настроен" };
  }

  try {
    const telegramMessage: TelegramMessage = {
      chat_id: targetChatId,
      text: message,
      parse_mode: "HTML",
    };

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(telegramMessage),
    });

    const data = (await response.json()) as { ok?: boolean; description?: string };

    if (!response.ok) {
      console.error("[TELEGRAM] Ошибка отправки в Telegram:", data);
      return {
        success: false,
        error: data.description || "Неизвестная ошибка",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("[TELEGRAM] Ошибка при отправке в Telegram:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Неизвестная ошибка",
    };
  }
}

/**
 * Экранирование HTML для безопасной отправки в Telegram
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

