# 📱 Telegram Notifications Service

Standalone сервис для отправки уведомлений в Telegram о посетителях сайта и заявках с Tilda.

## 🚀 Возможности

- ✅ **Отслеживание посетителей** (`/track-visitor`) - собирает данные о посетителях и отправляет уведомления
- ✅ **Tilda Webhook** (`/tilda-webhook`) - обработка заявок с лендингов Tilda
- ✅ **Фильтрация ботов** - автоматическое исключение поисковых роботов
- ✅ **Геолокация по IP** - определение города и страны посетителя
- ✅ **Определение устройства** - мобильное/планшет/десктоп
- ✅ **UTM-метки** - отслеживание источников трафика
- ✅ **Готов к деплою на AWS Lambda**

## 📋 Требования

- Node.js >= 18.0.0
- npm или yarn
- AWS Account (для деплоя на Lambda)
- Telegram Bot Token и Chat ID

## 🔧 Установка

```bash
# Клонируйте репозиторий или скопируйте файлы
cd telegram-notifications-service

# Установите зависимости
npm install

# Скопируйте .env.example в .env и заполните переменные
cp .env.example .env
```

## ⚙️ Настройка

### 1. Создание Telegram бота

1. Откройте [@BotFather](https://t.me/BotFather) в Telegram
2. Отправьте команду `/newbot`
3. Следуйте инструкциям и создайте бота
4. Сохраните токен бота

### 2. Получение Chat ID

1. Напишите вашему боту любое сообщение (например `/start`)
2. Откройте в браузере: `https://api.telegram.org/bot<ВАШ_ТОКЕН>/getUpdates`
3. Найдите в ответе `"chat":{"id":123456789}`
4. Сохраните этот ID

### 3. Настройка переменных окружения

Отредактируйте `.env` файл:

```env
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=123456789
PORT=3001
NODE_ENV=development
```

## 🏃 Локальный запуск

```bash
# Разработка (с hot-reload)
npm run dev

# Production
npm run build
npm start
```

Сервис будет доступен на `http://localhost:3001`

## 📡 API Endpoints

### POST /track-visitor

Отслеживает посетителя и отправляет уведомление в Telegram.

**Request Body:**
```json
{
  "page": "/ru",
  "landingPage": "/ru",
  "referrer": "https://google.com",
  "screenResolution": "1920x1080",
  "sessionId": "uuid-session-id",
  "utmSource": "yandex",
  "utmMedium": "cpc",
  "utmCampaign": "summer2024",
  "utmTerm": "таргетолог алматы",
  "utmContent": "banner_1",
  "isFirstVisit": true
}
```

**Response:**
```json
{
  "tracked": true,
  "visitorId": "uuid-visitor-id",
  "requestId": "abc123"
}
```

### POST /tilda-webhook

Обрабатывает webhook от Tilda и отправляет уведомление в Telegram.

**Request Body (пример):**
```json
{
  "name": "Иван Иванов",
  "phone": "+7 777 123 45 67",
  "email": "ivan@example.com",
  "message": "Хочу заказать разработку сайта"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Notification sent",
  "requestId": "abc123"
}
```

### GET /health

Проверка работоспособности сервиса.

**Response:**
```json
{
  "status": "ok",
  "service": "telegram-notifications",
  "timestamp": "2025-11-21T12:00:00.000Z"
}
```

## 🚀 Деплой на AWS Lambda

### Предварительные требования

1. Установите AWS CLI и настройте credentials
2. Установите Serverless Framework:
   ```bash
   npm install -g serverless
   ```

### Деплой

```bash
# Установите зависимости
npm install

# Соберите проект
npm run build

# Установите переменные окружения в AWS
export TELEGRAM_BOT_TOKEN=your_token
export TELEGRAM_CHAT_ID=your_chat_id

# Задеплойте
npm run deploy
```

Или используйте AWS Console для настройки переменных окружения в Lambda функции.

### Настройка переменных окружения в AWS

1. Откройте AWS Lambda Console
2. Выберите функцию `telegram-notifications-service-dev-api`
3. Перейдите в Configuration → Environment variables
4. Добавьте:
   - `TELEGRAM_BOT_TOKEN` = ваш токен
   - `TELEGRAM_CHAT_ID` = ваш Chat ID

## 🧪 Тестирование

### Тест отслеживания посетителя

```bash
curl -X POST http://localhost:3001/track-visitor \
  -H "Content-Type: application/json" \
  -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" \
  -d '{
    "page": "/ru",
    "referrer": "https://google.com",
    "screenResolution": "1920x1080",
    "utmSource": "yandex",
    "utmMedium": "cpc"
  }'
```

### Тест Tilda webhook

```bash
curl -X POST http://localhost:3001/tilda-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Тестовый пользователь",
    "phone": "+7 777 123 45 67",
    "email": "test@example.com",
    "message": "Тестовое сообщение"
  }'
```

### Проверка health endpoint

```bash
curl http://localhost:3001/health
```

## 📁 Структура проекта

```
telegram-notifications-service/
├── src/
│   ├── handlers/
│   │   ├── track-visitor.ts    # Обработчик отслеживания посетителей
│   │   └── tilda-webhook.ts     # Обработчик Tilda webhook
│   ├── utils/
│   │   ├── telegram.ts          # Утилиты для отправки в Telegram
│   │   ├── bot-detector.ts      # Определение ботов
│   │   ├── geo-location.ts      # Геолокация по IP
│   │   └── visitor-formatter.ts # Форматирование сообщений
│   ├── app.ts                   # Express приложение
│   ├── server.ts                # Сервер для локального запуска
│   └── serverless.ts            # Lambda handler
├── package.json
├── tsconfig.json
├── serverless.yml               # Конфигурация для AWS Lambda
├── .env.example
└── README.md
```

## 🔍 Логирование

Сервис использует подробное логирование с префиксами:

- `[TRACK-xxx]` - отслеживание посетителей
- `[TILDA-xxx]` - обработка Tilda webhook
- `[TELEGRAM]` - отправка в Telegram
- `[BOT-DETECTOR]` - определение ботов
- `[GEO-LOCATION]` - геолокация

## ⚠️ Ограничения

- **Геолокация:** Используется бесплатный сервис ip-api.com (45 запросов/минуту)
- **Хранение данных:** В текущей версии используется in-memory storage для проверки новых посетителей. Для production рекомендуется использовать Redis или БД.
- **Rate limiting:** Не реализован, рекомендуется добавить при необходимости.

## 📝 Лицензия

MIT

## 🤝 Поддержка

При возникновении проблем проверьте:

1. Правильность переменных окружения
2. Логи сервиса
3. Статус Telegram Bot API
4. Настройки CORS (если запросы идут с другого домена)

