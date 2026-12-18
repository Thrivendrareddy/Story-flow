import { Router } from "express";
import { z } from "zod";

import { env } from "../config/env.js";
import { createRateLimit } from "../middleware/rateLimit.js";
import { UserModel } from "../models/User.js";
import {
  AuthFailureError,
  clearAuthCookies,
  createAccessToken,
  createCsrfToken,
  createEmailVerificationToken,
  createPasswordResetToken,
  createRefreshToken,
  createRefreshTokenId,
  getPasswordResetVersion,
  hashPassword,
  normalizeEmail,
  publicBaseUrl,
  readAccessUser,
  readRefreshSessionUser,
  requireCsrf,
  safeName,
  serializeUser,
  setCsrfCookie,
  setRefreshCookie,
  validatePasswordStrength,
  verifyEmailVerificationToken,
  verifyPassword,
  verifyPasswordResetToken,
} from "../utils/auth.js";
import { sendError } from "../utils/http.js";

const registerSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  timezone: z.string().trim().min(2).max(80).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const tokenSchema = z.object({
  token: z.string().min(16).max(2048),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(16).max(2048),
  password: z.string().min(8).max(128),
});

export const authRouter = Router();

authRouter.get("/csrf-token", createRateLimit("auth:csrf-token", 60, 60_000), (_request, response) => {
  const csrfToken = createCsrfToken();
  setCsrfCookie(response, csrfToken);
  response.json({ csrf_token: csrfToken });
});

authRouter.post("/register", createRateLimit("auth:register", 10, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const payload = registerSchema.parse(request.body);
    const email = normalizeEmail(payload.email);
    const name = safeName(payload.name);
    const timezone = payload.timezone?.trim() || undefined;
    const passwordStrengthError = validatePasswordStrength(payload.password);

    if (name.length < 2 || name.length > 60) {
      sendError(response, 422, "Name must be 2-60 characters");
      return;
    }

    if (passwordStrengthError) {
      sendError(response, 422, passwordStrengthError);
      return;
    }

    const existing = await UserModel.findOne({ email }).exec();
    if (existing) {
      sendError(
        response,
        409,
        env.requireEmailVerification && !existing.emailVerified
          ? "Email already registered but not verified. Use Resend verification email from the login page."
          : "Email already registered",
      );
      return;
    }

    const user = await UserModel.create({
      name,
      email,
      passwordHash: await hashPassword(payload.password),
      createdAt: new Date().toISOString(),
      emailVerified: !env.requireEmailVerification,
      timezone,
      tokenVersion: 0,
      passwordResetVersion: 0,
    });

    if (env.requireEmailVerification) {
      const verifyToken = await createEmailVerificationToken(user._id.toString(), user.email);
      const verifyUrl = `${publicBaseUrl(request)}/auth/verify?token=${encodeURIComponent(verifyToken)}`;
      response.status(201).json({
        message: "Registration successful. Please verify your email before login.",
        verification_required: true,
        debug_verify_url: env.isProduction ? undefined : verifyUrl,
      });
      return;
    }

    response.status(201).json({
      message: "Registration successful. Please login to continue.",
      verification_required: false,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
      return;
    }

    console.error("auth/register failed", error);
    sendError(response, 500, "Unable to register user");
  }
});

authRouter.post("/login", createRateLimit("auth:login", 12, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const payload = loginSchema.parse(request.body);
    const user = await UserModel.findOne({ email: normalizeEmail(payload.email) }).exec();

    if (!user) {
      sendError(response, 401, "Invalid credentials");
      return;
    }

    const valid = await verifyPassword(payload.password, user.passwordHash);
    if (!valid) {
      sendError(response, 401, "Invalid credentials");
      return;
    }

    if (env.requireEmailVerification && !user.emailVerified) {
      sendError(response, 403, "Please verify your email first.");
      return;
    }

    const refreshTokenId = createRefreshTokenId();
    user.refreshTokenId = refreshTokenId;
    await user.save();

    const accessToken = await createAccessToken(user._id.toString(), user.tokenVersion ?? 0);
    const refreshToken = await createRefreshToken(user._id.toString(), user.tokenVersion ?? 0, refreshTokenId);
    const csrfToken = createCsrfToken();

    setRefreshCookie(response, refreshToken);
    setCsrfCookie(response, csrfToken);

    response.json({
      user: serializeUser(user),
      access_token: accessToken,
      token_type: "bearer",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
      return;
    }

    sendError(response, 500, "Unable to login");
  }
});

authRouter.post("/refresh", createRateLimit("auth:refresh", 20, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const { user } = await readRefreshSessionUser(request);
    const refreshTokenId = createRefreshTokenId();
    user.refreshTokenId = refreshTokenId;
    await user.save();

    const accessToken = await createAccessToken(user._id.toString(), user.tokenVersion ?? 0);
    const refreshToken = await createRefreshToken(user._id.toString(), user.tokenVersion ?? 0, refreshTokenId);
    const csrfToken = createCsrfToken();

    setRefreshCookie(response, refreshToken);
    setCsrfCookie(response, csrfToken);

    response.json({
      access_token: accessToken,
      token_type: "bearer",
    });
  } catch (error) {
    if (error instanceof AuthFailureError) {
      clearAuthCookies(response);
      sendError(response, 401, "Invalid refresh token");
      return;
    }

    sendError(response, 500, "Unable to refresh session");
  }
});

authRouter.post("/logout", createRateLimit("auth:logout", 30, 60_000), async (request, response) => {
  const csrfError = requireCsrf(request);
  if (csrfError) {
    sendError(response, 403, csrfError);
    return;
  }

  try {
    const session = await readRefreshSessionUser(request).catch(() => null);
    if (session?.user) {
      session.user.refreshTokenId = undefined;
      await session.user.save();
    }
  } finally {
    clearAuthCookies(response);
    response.json({ message: "Logged out" });
  }
});

authRouter.get("/me", createRateLimit("auth:me", 120, 60_000), async (request, response) => {
  try {
    const user = await readAccessUser(request);
    response.json(serializeUser(user));
  } catch (error) {
    if (error instanceof AuthFailureError) {
      sendError(response, 401, "Invalid access token");
      return;
    }

    sendError(response, 500, "Could not load session");
  }
});

authRouter.post("/verify", createRateLimit("auth:verify", 20, 60_000), async (request, response) => {
  try {
    const payload = tokenSchema.parse(request.body);
    const claims = await verifyEmailVerificationToken(payload.token);
    const user = await UserModel.findById(claims.userId).exec();

    if (!user || normalizeEmail(user.email) !== normalizeEmail(claims.email)) {
      sendError(response, 400, "Invalid verification token");
      return;
    }

    user.emailVerified = true;
    await user.save();
    response.json({ message: "Email verified. You can now log in." });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof AuthFailureError) {
      sendError(response, 400, "Invalid verification token");
      return;
    }

    sendError(response, 500, "Could not verify email");
  }
});

authRouter.post(
  "/resend-verification",
  createRateLimit("auth:resend-verification", 10, 60_000),
  async (request, response) => {
    try {
      const payload = forgotPasswordSchema.parse(request.body);
      const user = await UserModel.findOne({ email: normalizeEmail(payload.email) }).exec();

      if (!user || user.emailVerified || !env.requireEmailVerification) {
        response.json({
          message: "If that account needs verification, a verification link has been prepared.",
        });
        return;
      }

      const verifyToken = await createEmailVerificationToken(user._id.toString(), user.email);
      const verifyUrl = `${publicBaseUrl(request)}/auth/verify?token=${encodeURIComponent(verifyToken)}`;

      response.json({
        message: "Verification link prepared.",
        debug_verify_url: env.isProduction ? undefined : verifyUrl,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
        return;
      }

      sendError(response, 500, "Could not resend verification");
    }
  },
);

authRouter.post(
  "/forgot-password",
  createRateLimit("auth:forgot-password", 10, 60_000),
  async (request, response) => {
    try {
      const payload = forgotPasswordSchema.parse(request.body);
      const user = await UserModel.findOne({ email: normalizeEmail(payload.email) }).exec();

      if (!user) {
        response.json({ message: "If that account exists, a reset link has been prepared." });
        return;
      }

      const resetToken = await createPasswordResetToken(
        user._id.toString(),
        user.email,
        getPasswordResetVersion(user),
      );
      const resetUrl = `${publicBaseUrl(request)}/auth/reset-password?token=${encodeURIComponent(resetToken)}`;

      response.json({
        message: "If that account exists, a reset link has been prepared.",
        debug_reset_url: env.isProduction ? undefined : resetUrl,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
        return;
      }

      sendError(response, 500, "Could not prepare password reset");
    }
  },
);

authRouter.post(
  "/reset-password",
  createRateLimit("auth:reset-password", 10, 60_000),
  async (request, response) => {
    try {
      const payload = resetPasswordSchema.parse(request.body);
      const strengthError = validatePasswordStrength(payload.password);

      if (strengthError) {
        sendError(response, 422, strengthError);
        return;
      }

      const claims = await verifyPasswordResetToken(payload.token);
      const user = await UserModel.findById(claims.userId).exec();

      if (
        !user ||
        normalizeEmail(user.email) !== normalizeEmail(claims.email) ||
        getPasswordResetVersion(user) !== claims.resetVersion
      ) {
        sendError(response, 400, "Invalid or expired reset token");
        return;
      }

      user.passwordHash = await hashPassword(payload.password);
      user.passwordResetVersion = getPasswordResetVersion(user) + 1;
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
      user.refreshTokenId = undefined;
      await user.save();

      response.json({ message: "Password updated. Please log in again." });
    } catch (error) {
      if (error instanceof z.ZodError) {
        sendError(response, 422, error.issues[0]?.message ?? "Invalid request");
        return;
      }
      if (error instanceof AuthFailureError) {
        sendError(response, 400, "Invalid or expired reset token");
        return;
      }

      sendError(response, 500, "Could not reset password");
    }
  },
);
