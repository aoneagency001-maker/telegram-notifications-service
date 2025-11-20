# 🚀 Инструкция по деплою на AWS Lambda

## Предварительные требования

1. **AWS Account** с настроенными credentials
2. **Node.js >= 18** установлен локально
3. **Serverless Framework** установлен глобально:
   ```bash
   npm install -g serverless
   ```

## Шаг 1: Настройка AWS Credentials

```bash
aws configure
```

Введите:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (например: `us-east-1`)
- Default output format: `json`

## Шаг 2: Настройка переменных окружения

Создайте файл `.env` или установите переменные окружения:

```bash
export TELEGRAM_BOT_TOKEN=your_bot_token_here
export TELEGRAM_CHAT_ID=your_chat_id_here
```

Или создайте `.env` файл (не коммитьте его в Git!):

```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
```

## Шаг 3: Сборка проекта

```bash
npm install
npm run build
```

## Шаг 4: Деплой

```bash
npm run deploy
```

Или напрямую:

```bash
serverless deploy
```

## Шаг 5: Получение URL

После деплоя вы получите URL вида:

```
https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/
```

Используйте его для отправки запросов:

- `POST https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/track-visitor`
- `POST https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/tilda-webhook`
- `GET https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/health`

## Альтернативный способ: Настройка переменных через AWS Console

1. Откройте [AWS Lambda Console](https://console.aws.amazon.com/lambda/)
2. Найдите функцию `telegram-notifications-service-dev-api`
3. Перейдите в **Configuration** → **Environment variables**
4. Добавьте:
   - `TELEGRAM_BOT_TOKEN` = ваш токен
   - `TELEGRAM_CHAT_ID` = ваш Chat ID
5. Сохраните изменения

## Тестирование после деплоя

```bash
# Health check
curl https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/health

# Test track-visitor
curl -X POST https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/track-visitor \
  -H "Content-Type: application/json" \
  -H "User-Agent: Mozilla/5.0" \
  -d '{
    "page": "/ru",
    "referrer": "https://google.com",
    "screenResolution": "1920x1080",
    "utmSource": "yandex"
  }'

# Test tilda-webhook
curl -X POST https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/tilda-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Тест",
    "phone": "+7 777 123 45 67",
    "email": "test@example.com",
    "message": "Тестовое сообщение"
  }'
```

## Обновление после изменений

```bash
npm run build
npm run deploy
```

## Удаление деплоя

```bash
serverless remove
```

## Мониторинг и логи

Логи доступны через:

```bash
serverless logs -f api --tail
```

Или через AWS CloudWatch:
1. Откройте [CloudWatch Logs](https://console.aws.amazon.com/cloudwatch/)
2. Найдите log group: `/aws/lambda/telegram-notifications-service-dev-api`

## Стоимость

AWS Lambda имеет бесплатный tier:
- 1 миллион запросов в месяц бесплатно
- 400,000 GB-секунд времени выполнения бесплатно

Для большинства проектов этого достаточно.

