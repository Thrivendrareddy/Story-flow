import type { NextFunction, Request, Response } from "express";

import { env } from "../config/env.js";
import { sendError } from "../utils/http.js";

type Bucket = {
  count: number;
  resetAt: number;
  lastSeenAt: number;
};

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5_000;
const PRUNE_INTERVAL_MS = 60_000;

let nextPruneAt = 0;

function normalizeIp(raw: string): string {
  const value = raw.trim();
  if (!value) {
    return "local";
  }

  if (value.includes(":") && value.includes(".")) {
    return value.split(":")[0] ?? value;
  }

  return value;
}

function getClientIp(request: Request): string {
  const proxied = env.trustProxyIpHeader ? normalizeIp(request.get(env.trustProxyIpHeader) ?? "") : "local";
  if (proxied !== "local") {
    return proxied;
  }

  return normalizeIp(request.ip ?? "");
}

function pruneBuckets(now: number): void {
  if (now < nextPruneAt) {
    return;
  }

  nextPruneAt = now + PRUNE_INTERVAL_MS;

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }

  if (buckets.size <= MAX_BUCKETS) {
    return;
  }

  const ordered = Array.from(buckets.entries()).sort((left, right) => left[1].lastSeenAt - right[1].lastSeenAt);
  const removeCount = buckets.size - MAX_BUCKETS;

  for (let index = 0; index < removeCount; index += 1) {
    const item = ordered[index];
    if (item) {
      buckets.delete(item[0]);
    }
  }
}

export function createRateLimit(scope: string, limit: number, windowMs: number) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const now = Date.now();
    pruneBuckets(now);

    const bucketKey = `${scope}:${getClientIp(request)}`;
    const current = buckets.get(bucketKey);

    if (!current || current.resetAt <= now) {
      buckets.set(bucketKey, {
        count: 1,
        resetAt: now + windowMs,
        lastSeenAt: now,
      });
      next();
      return;
    }

    if (current.count >= limit) {
      response.setHeader("Retry-After", String(Math.max(Math.ceil((current.resetAt - now) / 1000), 1)));
      sendError(response, 429, "Too many requests");
      return;
    }

    current.count += 1;
    current.lastSeenAt = now;
    buckets.set(bucketKey, current);
    next();
  };
}
