import { Router } from "express";

import { databaseStatus } from "../config/database.js";
import { env } from "../config/env.js";
import { createRateLimit } from "../middleware/rateLimit.js";
import { AuthFailureError, readAccessUser } from "../utils/auth.js";
import { sendError } from "../utils/http.js";

export const opsRouter = Router();

opsRouter.get("/status", createRateLimit("ops:status", 60, 60_000), async (request, response) => {
  try {
    await readAccessUser(request);

    response.setHeader("Cache-Control", "private, no-store");
    response.json({
      checked_at: new Date().toISOString(),
      app: {
        public_app_url_configured: Boolean(env.publicAppUrl.trim()),
        email_verification_required: env.requireEmailVerification,
      },

      mongo: {
        configured: Boolean(env.mongoUri.trim()),
        reachable: databaseStatus() === "connected",
      },
      email: {
        enabled: false,
        provider: "none",
        sender_valid: false,
        sender_domain: null,
      },
      ai: {
        enabled: false,
        model: null,
        fallback_model: null,
        moderation_model: null,
        moderation_fail_closed: false,
      },
      rate_limiter: {
        shared_required: false,
        local_fallback_allowed: true,
        trusted_proxy_header: env.trustProxyIpHeader || null,
      },
    });
  } catch (error) {
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not load ops status");
  }
});
