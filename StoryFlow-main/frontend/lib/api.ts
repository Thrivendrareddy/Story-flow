"use client";

import {
  AnalyticsOverview,
  AuthResponse,
  LibrarySearchResult,
  LearningContent,
  OpsStatus,
  ProgressSummary,
  SimplifiedLessonResult,
  StreakState,
  User,
} from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const CSRF_COOKIE_NAME = "csrf_token";

export type RegisterResponse = {
  message: string;
  verification_required: boolean;
  debug_verify_url?: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const entry = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${name}=`));

  return entry ? decodeURIComponent(entry.split("=")[1]) : null;
}

export async function ensureCsrfToken(): Promise<string> {
  const existing = getCookie(CSRF_COOKIE_NAME);
  if (existing) {
    return existing;
  }

  const response = await fetch(`${API_BASE_URL}/auth/csrf-token`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new ApiError("Could not initialize secure session", response.status);
  }

  const payload = (await response.json()) as { csrf_token: string };
  return payload.csrf_token;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: Record<string, unknown>;
  token?: string;
  withCsrf?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  if (options.withCsrf && method !== "GET") {
    const csrfToken = await ensureCsrfToken();
    headers["X-CSRF-Token"] = csrfToken;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = "Request failed";
    try {
      const payload = (await response.json()) as { detail?: string };
      detail = payload.detail ?? detail;
    } catch {
      // Keep fallback error detail.
    }
    throw new ApiError(detail, response.status);
  }

  return (await response.json()) as T;
}

export function registerUser(name: string, email: string, password: string): Promise<RegisterResponse> {
  return request<RegisterResponse>("/auth/register", {
    method: "POST",
    withCsrf: true,
    body: {
      name,
      email,
      password,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });
}

export function loginUser(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    withCsrf: true,
    body: { email, password },
  });
}

export function refreshUserToken(): Promise<{ access_token: string; token_type: string }> {
  return request<{ access_token: string; token_type: string }>("/auth/refresh", {
    method: "POST",
    withCsrf: true,
  });
}

export function logoutUser(): Promise<{ message: string }> {
  return request<{ message: string }>("/auth/logout", {
    method: "POST",
    withCsrf: true,
  });
}

export function fetchCurrentUser(token: string): Promise<User> {
  return request<User>("/auth/me", {
    token,
  });
}

type FetchDailyContentOptions = {
  count?: number;
  seed?: string;
  avoidThemes?: string[];
  customTopic?: string;
  timezoneOffsetMinutes?: number;
};

export type DailyContentResult = {
  items: LearningContent[];
  fallbackReason: string | null;
};

export function fetchDailyContent(
  token: string,
  options: FetchDailyContentOptions = {},
): Promise<DailyContentResult> {
  const count = options.count ?? 6;
  const tzOffset = Number.isFinite(options.timezoneOffsetMinutes)
    ? Math.trunc(options.timezoneOffsetMinutes as number)
    : new Date().getTimezoneOffset();

  return ensureCsrfToken().then(async (csrfToken) => {
    const response = await fetch(`${API_BASE_URL}/content/daily`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        count,
        seed: options.seed?.trim() || undefined,
        avoid_themes: (options.avoidThemes ?? []).map((theme) => theme.trim()).filter(Boolean),
        custom_topic: options.customTopic?.trim() || undefined,
        tz_offset: tzOffset,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      let detail = "Request failed";
      try {
        const payload = (await response.json()) as { detail?: string };
        detail = payload.detail ?? detail;
      } catch {
        // Keep fallback error detail.
      }
      throw new ApiError(detail, response.status);
    }

    const items = (await response.json()) as LearningContent[];
    const fallbackReason = response.headers.get("x-storyflow-fallback-reason");
    return {
      items,
      fallbackReason,
    };
  });
}

export function searchLibrary(token: string, query: string, limit = 6): Promise<LibrarySearchResult> {
  const params = new URLSearchParams();
  params.set("q", query.trim());
  params.set("limit", String(limit));

  return fetch(`${API_BASE_URL}/content/search?${params.toString()}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  }).then(async (response) => {
    if (!response.ok) {
      let detail = "Request failed";
      try {
        const payload = (await response.json()) as { detail?: string };
        detail = payload.detail ?? detail;
      } catch {
        // Keep fallback error detail.
      }
      throw new ApiError(detail, response.status);
    }

    return (await response.json()) as LibrarySearchResult;
  });
}

export function generateSimplifiedLesson(
  token: string,
  query: string,
  options: { count?: number; timezoneOffsetMinutes?: number } = {},
): Promise<SimplifiedLessonResult> {
  const tzOffset = Number.isFinite(options.timezoneOffsetMinutes)
    ? Math.trunc(options.timezoneOffsetMinutes as number)
    : new Date().getTimezoneOffset();

  return ensureCsrfToken().then(async (csrfToken) => {
    const response = await fetch(`${API_BASE_URL}/content/simplify`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        q: query.trim(),
        count: options.count ?? 6,
        tz_offset: tzOffset,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      let detail = "Request failed";
      try {
        const payload = (await response.json()) as { detail?: string };
        detail = payload.detail ?? detail;
      } catch {
        // Keep fallback error detail.
      }
      throw new ApiError(detail, response.status);
    }

    return (await response.json()) as SimplifiedLessonResult;
  });
}

type MarkReadOptions = {
  timezoneOffsetMinutes?: number;
  wordsRead?: number;
  secondsSpent?: number;
};

export function markRead(token: string, contentId: number, options: MarkReadOptions = {}): Promise<StreakState> {
  const timezoneOffsetMinutes = Number.isFinite(options.timezoneOffsetMinutes)
    ? Math.trunc(options.timezoneOffsetMinutes as number)
    : new Date().getTimezoneOffset();
  return request<StreakState>("/progress/mark-read", {
    method: "POST",
    token,
    withCsrf: true,
    body: {
      content_id: contentId,
      completion_status: true,
      timezone_offset_minutes: timezoneOffsetMinutes,
      words_read: options.wordsRead,
      seconds_spent: options.secondsSpent,
    },
  });
}

export function fetchProgressSummary(token: string): Promise<ProgressSummary> {
  return request<ProgressSummary>("/progress/summary", {
    token,
  });
}

export function fetchAnalyticsOverview(token: string): Promise<AnalyticsOverview> {
  return request<AnalyticsOverview>("/analytics/overview", {
    token,
  });
}

export function fetchOpsStatus(token: string): Promise<OpsStatus> {
  return request<OpsStatus>("/ops/status", {
    token,
  });
}

export function savePushToken(token: string, pushToken: string): Promise<{ message: string }> {
  return request<{ message: string }>("/reminders/push-token", {
    method: "POST",
    token,
    withCsrf: true,
    body: { token: pushToken },
  });
}

export function saveEmailReminder(
  token: string,
  email: string,
  enabled: boolean,
  preferredHour: number,
): Promise<{ message: string }> {
  return request<{ message: string }>("/reminders/email", {
    method: "POST",
    token,
    withCsrf: true,
    body: {
      email,
      enabled,
      preferred_hour: preferredHour,
    },
  });
}

export function requestPasswordReset(email: string): Promise<{ message: string; debug_reset_url?: string }> {
  return request<{ message: string; debug_reset_url?: string }>("/auth/forgot-password", {
    method: "POST",
    withCsrf: true,
    body: { email },
  });
}

export function resetPassword(
  token: string,
  password: string,
): Promise<{ message: string; detail?: string }> {
  return request<{ message: string; detail?: string }>("/auth/reset-password", {
    method: "POST",
    withCsrf: true,
    body: {
      token,
      password,
    },
  });
}

export function verifyEmailToken(
  token: string,
): Promise<{ message: string; detail?: string }> {
  return request<{ message: string; detail?: string }>("/auth/verify", {
    method: "POST",
    withCsrf: true,
    body: {
      token,
    },
  });
}

export function resendVerification(email: string): Promise<{ message: string; debug_verify_url?: string }> {
  return request<{ message: string; debug_verify_url?: string }>("/auth/resend-verification", {
    method: "POST",
    withCsrf: true,
    body: { email },
  });
}
