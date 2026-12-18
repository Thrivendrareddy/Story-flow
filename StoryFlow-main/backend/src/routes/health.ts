import { Router } from "express";

import { databaseStatus } from "../config/database.js";
import { createRateLimit } from "../middleware/rateLimit.js";

export const healthRouter = Router();

healthRouter.get("/health", createRateLimit("health", 120, 60_000), (_request, response) => {
  response.json({
    status: "ok",
    checked_at: new Date().toISOString(),
    database: {
      status: databaseStatus(),
    },
  });
});
