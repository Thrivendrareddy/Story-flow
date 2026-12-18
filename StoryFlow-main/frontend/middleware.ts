import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const isDev = process.env.NODE_ENV !== "production";

function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function buildCsp(nonce: string): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "https://www.gstatic.com",
    ...(isDev ? ["'unsafe-inline'", "'unsafe-eval'"] : []),
  ].join(" ");

  const styleSrc = [
    "'self'",
    "https://fonts.googleapis.com",
    ...(isDev ? ["http://fonts.googleapis.com", "'unsafe-inline'"] : [`'nonce-${nonce}'`]),
  ].join(" ");

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  let extraApiOrigin = "";
  if (apiBaseUrl && apiBaseUrl.startsWith("http")) {
    try {
      extraApiOrigin = new URL(apiBaseUrl).origin;
    } catch {
      // Ignore invalid URL
    }
  }

  const connectSrc = [
    "'self'",
    "http://localhost:*",
    "http://127.0.0.1:*",
    ...(extraApiOrigin ? [extraApiOrigin] : []),
    "https://*.googleapis.com",
    "https://*.gstatic.com",
    "https://fcmregistrations.googleapis.com",
    "https://fcm.googleapis.com",
    ...(isDev ? ["ws://127.0.0.1:*", "ws://localhost:*"] : []),
  ].filter(Boolean).join(" ");

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "img-src 'self' data: https:",
    "font-src 'self' data: https:",
    `style-src ${styleSrc}`,
    `style-src-elem ${styleSrc}`,
    `script-src ${scriptSrc}`,
    `connect-src ${connectSrc}`,
    "worker-src 'self' blob:",
  ].join("; ");
}

export function middleware(request: NextRequest): NextResponse {
  const nonce = createNonce();
  const csp = buildCsp(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|opengraph-image|manifest.webmanifest|sw.js|firebase-messaging-sw.js|pwa-register.js|icons|robots.txt|sitemap.xml).*)",
  ],
};
