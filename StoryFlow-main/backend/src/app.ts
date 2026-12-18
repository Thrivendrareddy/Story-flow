import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import type { NextFunction, Request, Response } from "express";

import { env } from "./config/env.js";
import { analyticsRouter } from "./routes/analytics.js";
import { authRouter } from "./routes/auth.js";
import { contentRouter } from "./routes/content.js";
import { healthRouter } from "./routes/health.js";
import { opsRouter } from "./routes/ops.js";
import { progressRouter } from "./routes/progress.js";
import { remindersRouter } from "./routes/reminders.js";
import { isAllowedOrigin } from "./utils/auth.js";
import { sendError } from "./utils/http.js";

export const app = express();

app.disable("x-powered-by");
app.set("trust proxy", env.isProduction || Boolean(env.trustProxyIpHeader));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "X-CSRF-Token"],
  }),
);
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api", healthRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/content", contentRouter);
app.use("/api/v1/progress", progressRouter);
app.use("/api/v1/analytics", analyticsRouter);
app.use("/api/v1/reminders", remindersRouter);
app.use("/api/v1/ops", opsRouter);

app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  if (error instanceof Error && error.message === "Origin not allowed") {
    sendError(response, 403, "Origin check failed");
    return;
  }

  console.error("Unhandled backend error", error);
  sendError(response, 500, "Internal server error");
});
