import { config as loadEnv } from "dotenv";

loadEnv();

function asBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) {
    return fallback;
  }
  return value.trim().toLowerCase() === "true";
}

function asNumber(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const frontendUrl = process.env.FRONTEND_URL?.trim() || "http://localhost:3000";
const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? frontendUrl)
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV?.trim() || "development",
  port: asNumber(process.env.PORT, 4000),
  mongoUri: process.env.MONGODB_URI?.trim() || "mongodb://127.0.0.1:27017/storyflow",
  mongoDbName: process.env.MONGODB_DB_NAME?.trim() || "storyflow",
  frontendUrl,
  publicAppUrl: process.env.PUBLIC_APP_URL?.trim() || frontendUrl,
  allowedOrigins,
  trustProxyIpHeader: process.env.TRUST_PROXY_IP_HEADER?.trim().toLowerCase() || "",
  jwtSecretKey: process.env.JWT_SECRET_KEY?.trim() || "change-me",
  jwtAccessTokenMinutes: asNumber(process.env.JWT_ACCESS_TOKEN_MINUTES, 20),
  jwtRefreshTokenDays: asNumber(process.env.JWT_REFRESH_TOKEN_DAYS, 7),
  jwtIssuer: process.env.JWT_ISSUER?.trim() || "storyflow",
  jwtAudience: process.env.JWT_AUDIENCE?.trim() || "storyflow-web",
  secureCookies: asBoolean(process.env.SECURE_COOKIES, process.env.NODE_ENV === "production"),
  allowInsecureLocalCookies: asBoolean(process.env.ALLOW_INSECURE_LOCAL_COOKIES, false),
  requireEmailVerification: asBoolean(process.env.REQUIRE_EMAIL_VERIFICATION, false),
  isProduction: (process.env.NODE_ENV?.trim() || "development") === "production",
} as const;
