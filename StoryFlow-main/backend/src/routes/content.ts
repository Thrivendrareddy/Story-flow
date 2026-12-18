import { Router } from "express";
import { z } from "zod";

import { createRateLimit } from "../middleware/rateLimit.js";
import { AuthFailureError, readAccessUser, requireCsrf } from "../utils/auth.js";
import {
  asTopicResponseItems,
  getAvailableThemes,
  hashSeed,
  loadLearningContent,
  pickRowsForTheme,
  pickThemeForDaily,
  pickThemeForTopic,
  searchContent,
  toApiContent,
  uniqueSources,
} from "../utils/content.js";
import { dateFromTimezoneOffset, sanitizeTimezoneOffset } from "../utils/date.js";
import { sendError } from "../utils/http.js";

const dailyContentSchema = z.object({
  count: z.number().int().min(1).max(12).optional(),
  seed: z.string().trim().min(1).max(64).optional(),
  avoid_themes: z.array(z.string().trim().min(1).max(80)).max(24).optional(),
  custom_topic: z.string().trim().min(1).max(80).optional(),
  tz_offset: z.number().int().min(-14 * 60).max(14 * 60).optional(),
});

const simplifyLessonSchema = z.object({
  q: z.string().trim().min(2).max(80),
  count: z.number().int().min(1).max(12).optional(),
  tz_offset: z.number().int().min(-14 * 60).max(14 * 60).optional(),
});

function parseQuery(raw: string | undefined | null): string | null {
  const query = raw?.trim() ?? "";
  if (query.length < 2) {
    return null;
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9 ,.'-]{1,79}$/.test(query)) {
    return null;
  }
  return query.slice(0, 80);
}

export const contentRouter = Router();

contentRouter.post("/daily", createRateLimit("content:daily", 90, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const user = await readAccessUser(request);
    const payload = dailyContentSchema.parse(request.body);
    const tzOffset = sanitizeTimezoneOffset(payload.tz_offset);
    const targetDate = dateFromTimezoneOffset(tzOffset);
    const count = payload.count ?? 6;
    const sessionSeed = payload.seed?.trim() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const rows = await loadLearningContent();
    const themes = getAvailableThemes(rows);
    const customTopic = parseQuery(payload.custom_topic);

    if (payload.custom_topic && !customTopic) {
      sendError(
        response,
        422,
        "Topic must be 2-80 characters and contain only letters, numbers, spaces, comma, period, apostrophe, or hyphen.",
      );
      return;
    }

    if (!rows.length || !themes.length) {
      sendError(response, 503, "Learning content is not available");
      return;
    }

    const selectedTheme = customTopic
      ? pickThemeForTopic(customTopic, themes)
      : pickThemeForDaily(rows, user._id.toString(), targetDate, sessionSeed, payload.avoid_themes ?? []);
    const items = pickRowsForTheme(rows, selectedTheme, count, `${user._id.toString()}:${targetDate}:${sessionSeed}`);

    if (customTopic && normalizeHeaderReason(customTopic, selectedTheme)) {
      response.setHeader("x-storyflow-fallback-reason", "custom-topic-theme-fallback");
    }

    response.json(toApiContent(items));
  } catch (error) {
    if (error instanceof z.ZodError) {
      sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
      return;
    }
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not load daily content");
  }
});

contentRouter.get("/search", createRateLimit("content:search", 90, 60_000), async (request, response) => {
  try {
    await readAccessUser(request);
    const query = parseQuery(typeof request.query.q === "string" ? request.query.q : "");
    if (!query) {
      sendError(
        response,
        422,
        "Search query must be 2-80 characters and contain only letters, numbers, spaces, comma, period, apostrophe, or hyphen.",
      );
      return;
    }

    const rawLimit = Number.parseInt(String(request.query.limit ?? "6"), 10);
    const limit = Number.isFinite(rawLimit) ? rawLimit : 6;
    const matches = await searchContent(query, limit);

    response.json({
      query,
      matches,
    });
  } catch (error) {
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not search content");
  }
});

contentRouter.post("/simplify", createRateLimit("content:simplify", 45, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const user = await readAccessUser(request);
    const payload = simplifyLessonSchema.parse(request.body);
    const query = parseQuery(payload.q);

    if (!query) {
      sendError(
        response,
        422,
        "Search query must be 2-80 characters and contain only letters, numbers, spaces, comma, period, apostrophe, or hyphen.",
      );
      return;
    }

    const count = payload.count ?? 6;
    const tzOffset = sanitizeTimezoneOffset(payload.tz_offset);
    const targetDate = dateFromTimezoneOffset(tzOffset);
    const matches = await searchContent(query, 8);
    const rows = await loadLearningContent();
    const themes = getAvailableThemes(rows);

    if (!rows.length || !themes.length) {
      sendError(response, 503, "Learning content is not available");
      return;
    }

    const selectedTheme = matches[0]?.theme ? matches[0].theme : pickThemeForTopic(query, themes);
    const selectedRows = pickRowsForTheme(rows, selectedTheme, count, `${user._id.toString()}:${targetDate}:${query}`);
    const sources = uniqueSources(matches);
    const fallbackReason = matches.length ? null : "search-no-matches";

    response.json({
      items: asTopicResponseItems(query, selectedRows, count, `${query}:${targetDate}:${hashSeed(query)}`),
      sources,
      mode: "offline-theme-fallback",
      fallback_reason: fallbackReason,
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

    sendError(response, 500, "Could not simplify content");
  }
});

function normalizeHeaderReason(topic: string, selectedTheme: string): boolean {
  return topic.trim().toLowerCase() !== selectedTheme.trim().toLowerCase();
}
