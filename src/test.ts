/**
 * Test Script
 * Тестирование endpoints сервиса
 */

const BASE_URL = process.env.TEST_URL || "http://localhost:3001";

async function testHealth() {
  console.log("🔍 Testing /health endpoint...");
  try {
    const response = await fetch(`${BASE_URL}/health`);
    const data = await response.json();
    console.log("✅ Health check:", data);
  } catch (error) {
    console.error("❌ Health check failed:", error);
  }
}

async function testTrackVisitor() {
  console.log("\n🔍 Testing /track-visitor endpoint...");
  try {
    const response = await fetch(`${BASE_URL}/track-visitor`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      body: JSON.stringify({
        page: "/ru",
        landingPage: "/ru",
        referrer: "https://google.com",
        screenResolution: "1920x1080",
        sessionId: "test-session-123",
        utmSource: "yandex",
        utmMedium: "cpc",
        utmCampaign: "test-campaign",
        utmTerm: "тестовый запрос",
        isFirstVisit: true,
      }),
    });

    const data = (await response.json()) as { tracked?: boolean; reason?: string; visitorId?: string; requestId?: string };
    console.log("✅ Track visitor response:", data);

    if (data.tracked) {
      console.log("✅ Visitor tracked successfully!");
      console.log("📱 Check your Telegram for notification");
    } else {
      console.log("⚠️ Visitor not tracked. Reason:", data.reason);
    }
  } catch (error) {
    console.error("❌ Track visitor failed:", error);
  }
}

async function testTildaWebhook() {
  console.log("\n🔍 Testing /tilda-webhook endpoint...");
  try {
    const response = await fetch(`${BASE_URL}/tilda-webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "Тестовый пользователь",
        phone: "+7 777 123 45 67",
        email: "test@example.com",
        message: "Тестовое сообщение с Tilda",
      }),
    });

    const data = (await response.json()) as { success?: boolean; error?: string; message?: string; requestId?: string };
    console.log("✅ Tilda webhook response:", data);

    if (data.success) {
      console.log("✅ Notification sent successfully!");
      console.log("📱 Check your Telegram for notification");
    } else {
      console.log("❌ Failed to send notification:", data.error);
    }
  } catch (error) {
    console.error("❌ Tilda webhook failed:", error);
  }
}

async function runTests() {
  console.log("🧪 Starting tests...\n");
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  await testHealth();
  await testTrackVisitor();
  await testTildaWebhook();

  console.log("\n✅ Tests completed!");
}

runTests().catch(console.error);

