/**
 * Server Entry Point
 * Запуск Express сервера (для локальной разработки)
 */

import app from "./app";

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Telegram Notifications Service running on port ${PORT}`);
  console.log(`📡 Endpoints:`);
  console.log(`   POST /track-visitor`);
  console.log(`   POST /tilda-webhook`);
  console.log(`   GET  /health`);
});

