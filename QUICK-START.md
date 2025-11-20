# 🚀 Быстрый старт

## 1. Установка

```bash
cd telegram-notifications-service
npm install
```

## 2. Настройка

Создайте файл `.env`:

```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
PORT=3001
```

## 3. Запуск локально

```bash
# Development (с hot-reload)
npm run dev

# Production
npm run build
npm start
```

## 4. Тестирование

В другом терминале:

```bash
# Health check
curl http://localhost:3001/health

# Test track-visitor
curl -X POST http://localhost:3001/track-visitor \
  -H "Content-Type: application/json" \
  -H "User-Agent: Mozilla/5.0" \
  -d '{
    "page": "/ru",
    "referrer": "https://google.com",
    "screenResolution": "1920x1080",
    "utmSource": "yandex"
  }'

# Test tilda-webhook
curl -X POST http://localhost:3001/tilda-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Тест",
    "phone": "+7 777 123 45 67",
    "email": "test@example.com",
    "message": "Тестовое сообщение"
  }'
```

## 5. Деплой на AWS Lambda

```bash
# Настройте AWS credentials
aws configure

# Установите переменные окружения
export TELEGRAM_BOT_TOKEN=your_token
export TELEGRAM_CHAT_ID=your_chat_id

# Задеплойте
npm run build
npm run deploy
```

После деплоя вы получите URL для использования в production.

## 📝 Примечания

- Убедитесь, что Telegram Bot Token и Chat ID правильно настроены
- Проверьте логи в консоли при тестировании
- После деплоя на AWS Lambda проверьте CloudWatch Logs для отладки

