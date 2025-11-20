/**
 * Express Application
 * Основной файл Express сервера
 */

import express, { type Express, type Request, type Response } from "express";
import { handleTrackVisitor } from "./handlers/track-visitor";
import { handleTildaWebhook } from "./handlers/tilda-webhook";

const app: Express = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Trust proxy для правильного определения IP
app.set("trust proxy", true);

// Health check endpoint
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    service: "telegram-notifications",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.post("/track-visitor", handleTrackVisitor);
app.post("/tilda-webhook", handleTildaWebhook);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error("[APP] Unhandled error:", err);
  res.status(500).json({
    error: "Internal server error",
    message: err.message,
  });
});

export default app;

