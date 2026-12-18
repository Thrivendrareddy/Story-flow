import { Router } from "express";
import { z } from "zod";

import { createRateLimit } from "../middleware/rateLimit.js";
import { AuthFailureError, readAccessUser, requireCsrf } from "../utils/auth.js";
import { dateFromTimezoneOffset, sanitizeTimezoneOffset } from "../utils/date.js";
import { sendError } from "../utils/http.js";
import { buildDailyActivity, buildProgressSummary, markReadAndUpdateStreak } from "../utils/progress.js";

const markSchema = z.object({
  content_id: z.number().int().positive(),
  completion_status: z.boolean().default(true),
  timezone_offset_minutes: z.number().int().min(-840).max(840).optional(),
  words_read: z.number().int().min(0).max(2500).optional(),
  seconds_spent: z.number().int().min(0).max(7200).optional(),
});

export const progressRouter = Router();

progressRouter.post("/mark-read", createRateLimit("progress:mark-read", 90, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const user = await readAccessUser(request);
    const payload = markSchema.parse(request.body);
    const tzOffset = sanitizeTimezoneOffset(payload.timezone_offset_minutes ?? null);
    const streak = await markReadAndUpdateStreak({
      userId: user._id.toString(),
      contentId: payload.content_id,
      targetDate: dateFromTimezoneOffset(tzOffset),
      completionStatus: payload.completion_status,
      wordsRead: payload.words_read,
      secondsSpent: payload.seconds_spent,
    });

    response.json({
      current_streak: streak.currentStreak,
      longest_streak: streak.longestStreak,
      last_active_date: streak.lastActiveDate,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
      return;
    }
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Unable to update progress");
  }
});

progressRouter.get("/summary", createRateLimit("progress:summary", 120, 60_000), async (request, response) => {
  try {
    const user = await readAccessUser(request);
    const summary = await buildProgressSummary(user._id.toString());
    response.json({
      total_paragraphs_read: summary.totalParagraphsRead,
      total_words_read: summary.totalWordsRead,
      total_reading_seconds: summary.totalReadingSeconds,
      completion_rate: summary.completionRate,
      current_streak: summary.currentStreak,
      longest_streak: summary.longestStreak,
    });
  } catch (error) {
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not load progress summary");
  }
});

progressRouter.get("/activity", createRateLimit("progress:activity", 120, 60_000), async (request, response) => {
  try {
    const user = await readAccessUser(request);
    const rawDays = Number.parseInt(String(request.query.days ?? "30"), 10);
    const days = Number.isFinite(rawDays) ? rawDays : 30;
    const points = await buildDailyActivity(user._id.toString(), days);
    response.json(points);
  } catch (error) {
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not load activity");
  }
});
