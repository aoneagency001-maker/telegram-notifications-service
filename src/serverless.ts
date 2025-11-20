/**
 * AWS Lambda Handler
 * Обработчик для AWS Lambda (через serverless-http)
 */

import serverless from "serverless-http";
import app from "./app";

// Экспортируем handler для AWS Lambda
export const handler = serverless(app, {
  binary: ["application/json", "text/html"],
});

