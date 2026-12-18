import { Router } from "express";

import { createRateLimit } from "../middleware/rateLimit.js";
import { AuthFailureError, readAccessUser } from "../utils/auth.js";
import { sendError } from "../utils/http.js";
import { buildAnalyticsOverview } from "../utils/progress.js";

export const analyticsRouter = Router();

analyticsRouter.get("/overview", createRateLimit("analytics:overview", 90, 60_000), async (request, response) => {
  try {
    const user = await readAccessUser(request);
    const overview = await buildAnalyticsOverview(user._id.toString());

    response.json({
      daily_activity: overview.dailyActivity,
      weekly_activity: overview.weeklyActivity,
      monthly_activity: overview.monthlyActivity,
      total_paragraphs_read: overview.totalParagraphsRead,
      total_words_read: overview.totalWordsRead,
      total_reading_seconds: overview.totalReadingSeconds,
      completion_rate: overview.completionRate,
      ai_requests_today: 0,
      ai_requests_last_30_days: 0,
      estimated_ai_cost_usd: 0,
    });
  } catch (error) {
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not load analytics");
  }
});
