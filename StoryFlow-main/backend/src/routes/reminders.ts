import { Router } from "express";
import { z } from "zod";

import { createRateLimit } from "../middleware/rateLimit.js";
import { UserReminderModel } from "../models/UserReminder.js";
import { AuthFailureError, normalizeEmail, readAccessUser, requireCsrf } from "../utils/auth.js";
import { sendError } from "../utils/http.js";

const pushSchema = z.object({
  token: z.string().min(30).max(512),
});

const emailSchema = z.object({
  email: z.string().email(),
  enabled: z.boolean().default(true),
  preferred_hour: z.number().int().min(0).max(23),
});

export const remindersRouter = Router();

remindersRouter.post("/push-token", createRateLimit("reminders:push", 30, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const user = await readAccessUser(request);
    const payload = pushSchema.parse(request.body);
    const updatedAt = new Date().toISOString();

    await UserReminderModel.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          pushToken: payload.token,
          updatedAt,
        },
        $setOnInsert: {
          emailEnabled: false,
          preferredHour: 20,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    ).exec();

    response.json({ message: "Push token saved" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
      return;
    }
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not save push token");
  }
});

remindersRouter.post("/email", createRateLimit("reminders:email", 30, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const user = await readAccessUser(request);
    const payload = emailSchema.parse(request.body);
    const updatedAt = new Date().toISOString();

    await UserReminderModel.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          email: normalizeEmail(payload.email),
          emailEnabled: payload.enabled,
          preferredHour: payload.preferred_hour,
          updatedAt,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    ).exec();

    response.json({ message: "Email reminder preference saved" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
      return;
    }
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not save email reminder");
  }
});
