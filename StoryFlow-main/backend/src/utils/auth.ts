import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";

import { env } from "../config/env.js";
import { UserModel, type UserDocument } from "../models/User.js";

export const CSRF_COOKIE_NAME = "csrf_token";
export const REFRESH_COOKIE_NAME = "refresh_token";

const MIN_JWT_SECRET_LENGTH = 32;
const GOOGLE_ALIASED_DOMAINS = new Set(["gmail.com", "googlemail.com"]);

type TokenClaims = {
  userId: string;
  tokenVersion: number;
  refreshTokenId?: string;
};

type ActionTokenClaims = {
  userId: string;
  email: string;
  action: "verify_email" | "reset_password";
  resetVersion?: number;
};

export class AuthFailureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthFailureError";
  }
}

function getJwtSecret(): Uint8Array {
  if (env.jwtSecretKey.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error("JWT_SECRET_KEY must be at least 32 characters");
  }

  return new TextEncoder().encode(env.jwtSecretKey);
}

function canonicalizeEmailAddress(email: string): string {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.indexOf("@");

  if (atIndex <= 0 || atIndex === normalized.length - 1) {
    return normalized;
  }

  const localPart = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);

  if (!GOOGLE_ALIASED_DOMAINS.has(domain)) {
    return normalized;
  }

  const plusIndex = localPart.indexOf("+");
  const withoutPlus = plusIndex === -1 ? localPart : localPart.slice(0, plusIndex);
  const withoutDots = withoutPlus.replace(/\./g, "");

  return withoutDots ? `${withoutDots}@gmail.com` : normalized;
}

function enforceSameOrigin(request: Request): string | null {
  // Allow cross-site requests if CORS passes, because frontend (Vercel) and backend (Render) are on different domains.
  // We rely on the origin check below and CSRF tokens instead.

  const origin = request.get("origin");
  if (!origin) {
    return null;
  }

  if (isAllowedOrigin(origin)) {
    return null;
  }

  return "Origin check failed";
}

function userTokenVersion(user: UserDocument): number {
  return typeof user.tokenVersion === "number" ? user.tokenVersion : 0;
}

function userPasswordResetVersion(user: UserDocument): number {
  return typeof user.passwordResetVersion === "number" ? user.passwordResetVersion : 0;
}

function ensureTokenVersion(user: UserDocument, claims: TokenClaims): void {
  if (userTokenVersion(user) !== claims.tokenVersion) {
    throw new AuthFailureError("Token revoked");
  }
}

function ensureRefreshTokenId(user: UserDocument, claims: TokenClaims): void {
  if (!claims.refreshTokenId || user.refreshTokenId !== claims.refreshTokenId) {
    throw new AuthFailureError("Refresh token replay detected");
  }
}

function ensureSecureCookiePolicy(): void {
  if (env.isProduction && !env.secureCookies && !env.allowInsecureLocalCookies) {
    throw new Error("SECURE_COOKIES must be true in production");
  }
}

export function normalizeEmail(email: string): string {
  return canonicalizeEmailAddress(email);
}

export function safeName(name: string): string {
  return name.replace(/<[^>]+>/g, "").trim().replace(/\s+/g, " ");
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

export async function createAccessToken(userId: string, tokenVersion = 0): Promise<string> {
  return await new SignJWT({ type: "access", ver: tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(env.jwtIssuer)
    .setAudience(env.jwtAudience)
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${env.jwtAccessTokenMinutes}m`)
    .sign(getJwtSecret());
}

export async function createRefreshToken(
  userId: string,
  tokenVersion = 0,
  refreshTokenId: string,
): Promise<string> {
  return await new SignJWT({ type: "refresh", ver: tokenVersion, rti: refreshTokenId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(env.jwtIssuer)
    .setAudience(env.jwtAudience)
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${env.jwtRefreshTokenDays}d`)
    .sign(getJwtSecret());
}

async function createActionToken(claims: ActionTokenClaims, expiresIn: string): Promise<string> {
  const payload: {
    type: "action";
    action: ActionTokenClaims["action"];
    email: string;
    prv?: number;
  } = {
    type: "action",
    action: claims.action,
    email: claims.email,
  };

  if (claims.action === "reset_password") {
    payload.prv = claims.resetVersion ?? 0;
  }

  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(env.jwtIssuer)
    .setAudience(env.jwtAudience)
    .setSubject(claims.userId)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getJwtSecret());
}

async function verifyActionToken(
  token: string,
  expectedAction: ActionTokenClaims["action"],
): Promise<{ userId: string; email: string; resetVersion?: number }> {
  let payload: Awaited<ReturnType<typeof jwtVerify>>["payload"];
  try {
    const verified = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    });
    payload = verified.payload;
  } catch {
    throw new AuthFailureError("Invalid action token");
  }

  if (payload.type !== "action" || payload.action !== expectedAction) {
    throw new AuthFailureError("Invalid action token");
  }

  if (!payload.sub || typeof payload.email !== "string") {
    throw new AuthFailureError("Invalid action token claims");
  }

  return {
    userId: payload.sub,
    email: payload.email,
    resetVersion: typeof payload.prv === "number" ? payload.prv : undefined,
  };
}

export async function createEmailVerificationToken(userId: string, email: string): Promise<string> {
  return await createActionToken(
    {
      userId,
      email,
      action: "verify_email",
    },
    "24h",
  );
}

export async function verifyEmailVerificationToken(token: string): Promise<{ userId: string; email: string }> {
  const claims = await verifyActionToken(token, "verify_email");
  return {
    userId: claims.userId,
    email: claims.email,
  };
}

export async function createPasswordResetToken(
  userId: string,
  email: string,
  resetVersion: number,
): Promise<string> {
  return await createActionToken(
    {
      userId,
      email,
      action: "reset_password",
      resetVersion,
    },
    "1h",
  );
}

export async function verifyPasswordResetToken(
  token: string,
): Promise<{ userId: string; email: string; resetVersion: number }> {
  const claims = await verifyActionToken(token, "reset_password");
  if (typeof claims.resetVersion !== "number") {
    throw new AuthFailureError("Missing reset token version");
  }

  return {
    userId: claims.userId,
    email: claims.email,
    resetVersion: claims.resetVersion,
  };
}

export async function verifyToken(token: string, expectedType: "access" | "refresh"): Promise<TokenClaims> {
  let payload: Awaited<ReturnType<typeof jwtVerify>>["payload"];
  try {
    const verified = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    });
    payload = verified.payload;
  } catch {
    throw new AuthFailureError("Invalid token signature");
  }

  if (payload.type !== expectedType || !payload.sub) {
    throw new AuthFailureError("Invalid token");
  }

  const claims: TokenClaims = {
    userId: payload.sub,
    tokenVersion: typeof payload.ver === "number" ? payload.ver : 0,
  };

  if (typeof payload.rti === "string") {
    claims.refreshTokenId = payload.rti;
  }

  if (expectedType === "refresh" && !claims.refreshTokenId) {
    throw new AuthFailureError("Missing refresh token id");
  }

  return claims;
}

export function createCsrfToken(): string {
  return randomBytes(32).toString("base64url");
}

export function createRefreshTokenId(): string {
  return randomBytes(24).toString("base64url");
}

export function setCsrfCookie(response: Response, token: string): void {
  ensureSecureCookiePolicy();
  response.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: env.secureCookies,
    sameSite: env.isProduction ? "none" : "strict",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  });
}

export function setRefreshCookie(response: Response, token: string): void {
  ensureSecureCookiePolicy();
  response.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.secureCookies,
    sameSite: env.isProduction ? "none" : "strict",
    path: "/",
    maxAge: env.jwtRefreshTokenDays * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(response: Response): void {
  ensureSecureCookiePolicy();
  response.cookie(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: env.secureCookies,
    sameSite: env.isProduction ? "none" : "strict",
    path: "/",
    maxAge: 0,
  });
  response.cookie(CSRF_COOKIE_NAME, "", {
    httpOnly: false,
    secure: env.secureCookies,
    sameSite: env.isProduction ? "none" : "strict",
    path: "/",
    maxAge: 0,
  });
}

export function requireCsrf(request: Request): string | null {
  const originError = enforceSameOrigin(request);
  if (originError) {
    return originError;
  }

  const cookieToken = request.cookies?.[CSRF_COOKIE_NAME] ?? "";
  const headerToken = request.get("x-csrf-token") ?? "";

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return "CSRF validation failed";
  }

  return null;
}

export async function readAccessUser(request: Request): Promise<UserDocument> {
  const authorization = request.get("authorization") ?? "";
  if (!authorization.toLowerCase().startsWith("bearer ")) {
    throw new AuthFailureError("Missing bearer token");
  }

  const token = authorization.slice(7).trim();
  const claims = await verifyToken(token, "access");
  const user = (await UserModel.findById(claims.userId).exec()) as UserDocument | null;

  if (!user) {
    throw new AuthFailureError("User not found");
  }

  ensureTokenVersion(user, claims);
  return user;
}

export async function readRefreshSessionUser(
  request: Request,
): Promise<{ user: UserDocument; claims: TokenClaims }> {
  const refreshToken = request.cookies?.[REFRESH_COOKIE_NAME];
  if (!refreshToken) {
    throw new AuthFailureError("Missing refresh token");
  }

  const claims = await verifyToken(refreshToken, "refresh");
  const user = (await UserModel.findById(claims.userId).exec()) as UserDocument | null;

  if (!user) {
    throw new AuthFailureError("User not found");
  }

  ensureTokenVersion(user, claims);
  ensureRefreshTokenId(user, claims);

  return { user, claims };
}

export function validatePasswordStrength(password: string): string | null {
  const hasLetter = /[A-Za-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!hasLetter || !hasUppercase || !hasNumber || !hasSymbol) {
    return "Password must include at least one uppercase letter, one number, and one symbol.";
  }

  return null;
}

export function serializeUser(user: UserDocument) {
  return {
    user_id: user._id.toString(),
    name: user.name,
    email: user.email,
    created_at: user.createdAt,
    email_verified: Boolean(user.emailVerified),
    timezone: user.timezone,
  };
}

export function isAllowedOrigin(origin: string): boolean {
  if (env.allowedOrigins.includes(origin)) {
    return true;
  }

  if (!env.isProduction) {
    try {
      const parsed = new URL(origin);
      return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(parsed.hostname);
    } catch {
      return false;
    }
  }

  return false;
}

export function publicBaseUrl(request: Request): string {
  if (env.publicAppUrl) {
    return env.publicAppUrl.replace(/\/+$/, "");
  }

  return `${request.protocol}://${request.get("host") ?? "localhost:3000"}`;
}

export function getPasswordResetVersion(user: UserDocument): number {
  return userPasswordResetVersion(user);
}
