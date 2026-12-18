"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { CreditsReader } from "@/components/credits-reader";
import { useAuth } from "@/components/auth-provider";
import { generateSimplifiedLesson, markRead } from "@/lib/api";
import { generateOfflineBookParagraphs } from "@/lib/server/offline-book-content";
import type { LearningContent, SessionSource, StreakState } from "@/lib/types";

function createSessionSeed(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const INSTANT_DAILY_THEMES = [
  "friendship",
  "family",
  "loyalty",
  "courage",
  "emotional_intelligence",
  "communication",
  "respect",
  "critical_thinking",
  "leadership",
  "responsibility",
  "social_awareness",
  "personal_growth",
  "kindness",
  "overcoming_difficulty",
  "real_world_wisdom",
];

const TOPIC_THEME_KEYWORDS: Array<{ theme: string; keywords: string[] }> = [
  { theme: "family", keywords: ["family", "parent", "mother", "father", "home"] },
  { theme: "friendship", keywords: ["friend", "friendship", "bond", "circle"] },
  { theme: "courage", keywords: ["confidence", "courage", "brave", "fear", "interview"] },
  { theme: "communication", keywords: ["communication", "speak", "conversation", "talk", "listen"] },
  { theme: "leadership", keywords: ["lead", "leadership", "team", "influence"] },
  { theme: "respect", keywords: ["respect", "boundary", "boundaries", "dignity"] },
  { theme: "kindness", keywords: ["kind", "kindness", "care", "compassion"] },
  { theme: "responsibility", keywords: ["responsibility", "accountability", "duty"] },
  { theme: "critical_thinking", keywords: ["thinking", "decision", "clarity", "judgment"] },
  { theme: "personal_growth", keywords: ["growth", "habit", "focus", "discipline", "success"] },
  { theme: "emotional_intelligence", keywords: ["calm", "emotion", "stress", "overthinking", "mind"] },
];

function estimateWords(paragraphs: LearningContent[]): number {
  return paragraphs.reduce((sum, item) => {
    const words = item.paragraph_text.match(/[A-Za-z0-9'-]+/g);
    return sum + (words ? words.length : 0);
  }, 0);
}

function hashSeed(seed: string): number {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export default function LearnPage() {
  const searchParams = useSearchParams();
  const { accessToken, isAuthenticated, loading, refreshSession } = useAuth();
  const autoStartedRef = useRef(false);
  const generationInFlightRef = useRef(false);
  const pendingReaderJumpRef = useRef(false);
  const readerBoardRef = useRef<HTMLDivElement | null>(null);
  const lastLessonFingerprintRef = useRef<string | null>(null);
  const lessonRequestRef = useRef(0);

  const [lessons, setLessons] = useState<LearningContent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [streak, setStreak] = useState<StreakState | null>(null);
  const [customTopic, setCustomTopic] = useState("");
  const [topicLoading, setTopicLoading] = useState(false);
  const [sessionSourceOverride, setSessionSourceOverride] = useState<SessionSource[] | null>(null);
  const [sessionMode, setSessionMode] = useState<"daily" | "ai" | "offline-theme-fallback">("daily");

  const resetSessionView = useCallback(() => {
    lessonRequestRef.current += 1;
    generationInFlightRef.current = false;
    setFocusMode(false);
    setSessionStarted(false);
    setLessons([]);
    setFallbackReason(null);
    setSessionSourceOverride(null);
    setSessionMode("daily");
    setError(null);
    setStarting(false);
    setTopicLoading(false);
  }, []);

  const derivedSessionSources = useMemo(() => {
    const uniqueSources = new Map<
      string,
      {
        source_id?: string;
        source_title?: string;
        source_author?: string;
        theme?: string;
      }
    >();

    for (const lesson of lessons) {
      if (!lesson.source_id && !lesson.source_title && !lesson.source_author) {
        continue;
      }
      const key = lesson.source_id ?? lesson.source_title ?? `${lesson.source_author ?? "unknown"}-${lesson.theme}`;
      if (!uniqueSources.has(key)) {
        uniqueSources.set(key, {
          source_id: lesson.source_id,
          source_title: lesson.source_title,
          source_author: lesson.source_author,
          theme: lesson.theme,
        });
      }
    }

    return Array.from(uniqueSources.values());
  }, [lessons]);

  const sessionSources = sessionSourceOverride ?? derivedSessionSources;
  const licensedSession = sessionSources.length > 0 || lessons.some((lesson) => lesson.licensed);
  const generationBusy = starting || topicLoading;
  const showSetupPanels = !generationBusy && (!sessionStarted || !focusMode);
  const loadingLabel = topicLoading ? "Generating your topic lesson..." : "Preparing your reading session...";

  const nextInstantTheme = useCallback((seed: string) => {
    if (typeof window === "undefined") {
      return INSTANT_DAILY_THEMES[hashSeed(seed) % INSTANT_DAILY_THEMES.length] ?? "personal_growth";
    }

    const storageKey = "storyflow-instant-theme-index";
    const rawIndex = Number.parseInt(window.sessionStorage.getItem(storageKey) ?? "0", 10);
    const currentIndex = Number.isFinite(rawIndex) && rawIndex >= 0 ? rawIndex : 0;
    const theme = INSTANT_DAILY_THEMES[currentIndex % INSTANT_DAILY_THEMES.length] ?? "personal_growth";
    window.sessionStorage.setItem(storageKey, String(currentIndex + 1));
    return theme;
  }, []);

  const resolveTopicTheme = useCallback((topic: string) => {
    const normalized = topic.trim().toLowerCase();
    if (!normalized) {
      return nextInstantTheme("topic-fallback");
    }

    for (const entry of TOPIC_THEME_KEYWORDS) {
      if (entry.keywords.some((keyword) => normalized.includes(keyword))) {
        return entry.theme;
      }
    }

    return INSTANT_DAILY_THEMES[hashSeed(`topic:${normalized}`) % INSTANT_DAILY_THEMES.length] ?? "personal_growth";
  }, [nextInstantTheme]);

  const buildInstantLesson = useCallback(
    (seed: string, preferredTheme?: string) => {
      let theme = preferredTheme ?? nextInstantTheme(seed);

      for (let attempt = 0; attempt < 4; attempt += 1) {
        const variantSeed = `${seed}:${attempt}:${theme}`;
        const paragraphs = generateOfflineBookParagraphs(theme, 6, variantSeed);
        const fingerprint = paragraphs.join("|");

        if (fingerprint && fingerprint !== lastLessonFingerprintRef.current) {
          lastLessonFingerprintRef.current = fingerprint;
          const contentBase = 880_000 + (hashSeed(`${variantSeed}:content`) % 100_000);
          return paragraphs.map((paragraph, index) => ({
            content_id: contentBase + index,
            theme,
            paragraph_text: paragraph,
            difficulty_level: "A2-B1",
          }));
        }

        theme =
          preferredTheme && attempt === 0
            ? INSTANT_DAILY_THEMES[(hashSeed(`${seed}:${attempt}:next`) + attempt + 1) % INSTANT_DAILY_THEMES.length] ?? theme
            : INSTANT_DAILY_THEMES[(hashSeed(`${seed}:${attempt}:next`) + attempt + 1) % INSTANT_DAILY_THEMES.length] ?? theme;
      }

      const finalParagraphs = generateOfflineBookParagraphs(theme, 6, `${seed}:final:${theme}`);
      const finalBase = 880_000 + (hashSeed(`${seed}:final-content`) % 100_000);
      lastLessonFingerprintRef.current = finalParagraphs.join("|");
      return finalParagraphs.map((paragraph, index) => ({
        content_id: finalBase + index,
        theme,
        paragraph_text: paragraph,
        difficulty_level: "A2-B1",
      }));
    },
    [nextInstantTheme],
  );

  const syncProgressForSession = useCallback(
    async (sessionLessons: LearningContent[], tokenHint?: string | null) => {
      const firstContent = sessionLessons[0];
      if (!firstContent) {
        return;
      }

      const wordsRead = estimateWords(sessionLessons);
      const secondsSpent = Math.max(30, Math.round(wordsRead * 0.42));

      let currentToken = tokenHint ?? accessToken;
      if (!currentToken) {
        currentToken = await refreshSession();
      }
      if (!currentToken) {
        return;
      }

      try {
        const nextStreak = await markRead(currentToken, firstContent.content_id, {
          timezoneOffsetMinutes: new Date().getTimezoneOffset(),
          wordsRead,
          secondsSpent,
        });
        setStreak(nextStreak);
      } catch {
        const refreshed = await refreshSession();
        if (!refreshed) {
          return;
        }

        const nextStreak = await markRead(refreshed, firstContent.content_id, {
          timezoneOffsetMinutes: new Date().getTimezoneOffset(),
          wordsRead,
          secondsSpent,
        });
        setStreak(nextStreak);
      }
    },
    [accessToken, refreshSession],
  );

  const startReading = useCallback(async () => {
    if (generationInFlightRef.current) {
      return;
    }
    lessonRequestRef.current += 1;
    generationInFlightRef.current = true;
    pendingReaderJumpRef.current = true;

    setStarting(true);
    setFocusMode(true);
    setError(null);
    setFallbackReason(null);
    setSessionSourceOverride(null);
    setSessionMode("offline-theme-fallback");

    try {
      const seed = createSessionSeed();
      const currentLessons = buildInstantLesson(seed);
      if (!currentLessons[0]) {
        throw new Error("No lesson available for today.");
      }

      setLessons(currentLessons);
      setSessionStarted(true);
      setFocusMode(true);
      setFallbackReason(null);
      void syncProgressForSession(currentLessons, accessToken);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to start reading";
      setFocusMode(false);
      setError(message);
      setFallbackReason(null);
    } finally {
      generationInFlightRef.current = false;
      setStarting(false);
    }
  }, [accessToken, buildInstantLesson, syncProgressForSession]);

  const startTopicReading = useCallback(async () => {
    if (generationInFlightRef.current) {
      return;
    }

    const topic = customTopic.trim();
    if (topic.length < 2) {
      setError("Enter a topic with at least 2 characters.");
      return;
    }

    const requestId = lessonRequestRef.current + 1;
    lessonRequestRef.current = requestId;
    generationInFlightRef.current = true;
    pendingReaderJumpRef.current = true;
    setTopicLoading(true);
    setFocusMode(true);
    setError(null);
    setFallbackReason(null);
    setSessionSourceOverride(null);
    setSessionMode("offline-theme-fallback");

    try {
      const previewSeed = `${createSessionSeed()}:${topic.toLowerCase()}`;
      const previewLessons = buildInstantLesson(previewSeed, resolveTopicTheme(topic));
      setLessons(previewLessons);
      setSessionStarted(true);
      setFocusMode(true);

      let currentToken = accessToken;
      if (!currentToken) {
        currentToken = await refreshSession();
      }
      if (!currentToken) {
        if (lessonRequestRef.current === requestId) {
          setFallbackReason("custom-topic-generation-failed");
          setError("Session expired. Showing a quick preview lesson instead.");
          void syncProgressForSession(previewLessons, null);
        }
        return;
      }

      let lessonResult;

      try {
        lessonResult = await generateSimplifiedLesson(currentToken, topic, {
          count: 6,
          timezoneOffsetMinutes: new Date().getTimezoneOffset(),
        });
      } catch {
        const refreshed = await refreshSession();
        if (!refreshed) {
          if (lessonRequestRef.current === requestId) {
            setFallbackReason("custom-topic-generation-failed");
            setError("We kept the quick preview because the full topic lesson could not load.");
            void syncProgressForSession(previewLessons, currentToken);
          }
          return;
        }
        currentToken = refreshed;
        lessonResult = await generateSimplifiedLesson(refreshed, topic, {
          count: 6,
          timezoneOffsetMinutes: new Date().getTimezoneOffset(),
        });
      }

      const firstContent = lessonResult.items[0];
      if (!firstContent) {
        throw new Error("No topic lesson was available.");
      }

      if (lessonRequestRef.current !== requestId) {
        return;
      }

      setLessons(lessonResult.items);
      setSessionSourceOverride(lessonResult.sources);
      setSessionMode(lessonResult.mode);
      setFallbackReason(lessonResult.fallback_reason);
      setSessionStarted(true);
      setFocusMode(true);

      void syncProgressForSession(lessonResult.items, currentToken);
    } catch (topicError) {
      if (lessonRequestRef.current !== requestId) {
        return;
      }
      const message = topicError instanceof Error ? topicError.message : "Unable to create topic lesson";
      setFallbackReason("custom-topic-generation-failed");
      setError(message);
    } finally {
      if (lessonRequestRef.current === requestId) {
        generationInFlightRef.current = false;
        setTopicLoading(false);
      }
    }
  }, [accessToken, buildInstantLesson, customTopic, refreshSession, resolveTopicTheme, syncProgressForSession]);

  useEffect(() => {
    if (searchParams.get("autostart") !== "1") {
      return;
    }
    if (autoStartedRef.current || starting || sessionStarted) {
      return;
    }

    autoStartedRef.current = true;
    void startReading();
  }, [searchParams, sessionStarted, startReading, starting]);

  useEffect(() => {
    if (!sessionStarted || !lessons.length || !pendingReaderJumpRef.current) {
      return;
    }

    pendingReaderJumpRef.current = false;

    const scrollToReader = window.setTimeout(() => {
      readerBoardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 90);

    return () => window.clearTimeout(scrollToReader);
  }, [lessons, sessionStarted]);

  useEffect(() => {
    document.body.classList.toggle("reader-focus-mode", focusMode);
    document.documentElement.classList.toggle("reader-focus-mode", focusMode);

    return () => {
      document.body.classList.remove("reader-focus-mode");
      document.documentElement.classList.remove("reader-focus-mode");
    };
  }, [focusMode]);

  const fallbackMessage =
    fallbackReason === "custom-topic-quota-exceeded"
      ? "Daily custom-topic limit reached. Showing a StoryFlow offline book session."
      : fallbackReason === "openai-key-missing"
        ? "AI is not configured, so this session is using StoryFlow's offline book library."
        : fallbackReason === "custom-topic-moderation-unavailable"
          ? "Custom topic safety check is temporarily unavailable. Showing a StoryFlow offline book session."
        : fallbackReason === "custom-topic-generation-failed"
          ? "AI generation was temporarily unavailable. Showing a StoryFlow offline book session."
          : fallbackReason === "search-no-matches"
            ? "No strong raw-library matches were found, so StoryFlow created a simpler themed lesson instead."
            : fallbackReason === "simplifier-generation-failed"
              ? "The source-guided simplifier was unavailable, so StoryFlow created a simpler themed lesson instead."
          : fallbackReason === "offline-book-library"
            ? "AI generation was unavailable for this session, so StoryFlow loaded a longer offline reading from the book-inspired library."
          : null;

  if (!isAuthenticated) {
    return (
      <section className="panel-shell rounded-[2.2rem] p-6">
        <p className="section-kicker">Reading Flow</p>
        <h1 className="mt-4 font-serif text-4xl text-skyglass-700">Start Your Daily Reading Flow</h1>
        <p className="mt-3 text-sm leading-7 text-skyglass-700/82">
          Create your account to unlock one-theme sessions, streak tracking, custom AI topics, and a reading
          experience designed to feel calm on both desktop and mobile.
        </p>
        <Link
          href="/auth?tab=register"
          className="mt-5 inline-flex rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-5 py-2.5 text-sm text-white transition hover:brightness-105"
        >
          Create Account
        </Link>
      </section>
    );
  }

  if (focusMode && generationBusy && !sessionStarted) {
    return (
      <section className="reader-focus-stage">
        <div className="reader-focus-loading panel-dark flex min-h-[82dvh] flex-col items-center justify-center rounded-[1.65rem] px-6 py-10 text-center text-white shadow-[0_26px_54px_rgba(30,54,70,0.22)]">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-white" aria-hidden="true" />
          <p className="mt-5 text-[11px] uppercase tracking-[0.22em] text-white/55">Starting session</p>
          <p className="mt-2 text-lg font-medium text-white">{loadingLabel}</p>
          <p className="mt-2 max-w-md text-sm leading-7 text-white/72">
            Opening your reader now. The text will appear as soon as StoryFlow finishes preparing the session.
          </p>
          {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}
        </div>
      </section>
    );
  }

  if (focusMode && sessionStarted) {
    return (
      <section className="reader-focus-stage">
        <div ref={readerBoardRef}>
          <CreditsReader paragraphs={lessons} immersive onExit={resetSessionView} />
        </div>
        {error ? <p className="px-1 text-sm text-red-600">{error}</p> : null}
      </section>
    );
  }

  if (loading) {
    return <p className="text-sm text-skyglass-700">Loading your reading flow...</p>;
  }

  return (
    <section className="space-y-6 animate-floatIn">
      <header className="panel-shell relative overflow-hidden rounded-[2.4rem] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(236,184,118,0.18),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(110,167,206,0.16),transparent_42%)]" />
        <div className="relative">
          <aside className="rounded-[1.9rem] border border-skyglass-300/36 bg-white/76 p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/55">Session status</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-[1.35rem] bg-skyglass-100/72 p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-skyglass-700/55">Mode</p>
                <p className="mt-2 text-lg font-semibold text-skyglass-700">Cinematic scroll</p>
              </div>
              <div className="rounded-[1.35rem] bg-moss-100/76 p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-skyglass-700/55">Current streak</p>
                <p className="mt-2 text-lg font-semibold text-moss-700">{streak?.current_streak ?? 0} days</p>
              </div>
            </div>
          </aside>
        </div>
      </header>

      {showSetupPanels ? (
        <>
          <section className="panel-shell rounded-[2rem] p-5">
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => void startReading()}
                disabled={generationBusy}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#4f604a_0%,#799173_100%)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_14px_28px_rgba(79,96,74,0.18)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
              >
                Start Reading
              </button>

              {streak ? (
                <p className="text-sm text-moss-700">
                  Current streak: <strong>{streak.current_streak}</strong> days | Longest streak:{" "}
                  <strong>{streak.longest_streak}</strong>
                </p>
              ) : null}
            </div>
          </section>

          <section className="panel-shell rounded-[2rem] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/56">Search Topic</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={customTopic}
                onChange={(event) => setCustomTopic(event.target.value)}
                placeholder="Type a topic like focus, confidence, family, calm"
                className="w-full min-w-0 flex-1 rounded-full border border-skyglass-300/55 bg-white/85 px-4 py-3 text-sm text-skyglass-700 outline-none transition focus:border-skyglass-500"
                maxLength={80}
              />
              <button
                type="button"
                onClick={() => void startTopicReading()}
                disabled={generationBusy}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-5 py-3 text-sm font-medium text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
              >
                Generate Topic Lesson
              </button>
            </div>
            <p className="mt-3 text-sm text-skyglass-700/76">
              StoryFlow will use your stored books first, and if AI is available it will generate a cleaner topic lesson
              from that source.
            </p>
          </section>
        </>
      ) : null}

      {generationBusy && !sessionStarted ? (
        <section className="panel-shell rounded-[2rem] p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/56">Starting session</p>
          <p className="mt-3 text-base font-medium text-skyglass-700">{loadingLabel}</p>
          <p className="mt-2 text-sm text-skyglass-700/76">
            We&apos;ll jump straight into the scrolling reader as soon as the lesson is ready.
          </p>
        </section>
      ) : null}

      {fallbackMessage ? (
        <p className="rounded-[1.5rem] border border-amber-400/50 bg-amber-50/92 px-4 py-3 text-sm text-amber-900">
          {fallbackMessage}
        </p>
      ) : null}

      {sessionStarted ? (
        <section className="panel-shell rounded-[2rem] p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/56">Session Source</p>
          <div className="mt-3 grid gap-3 lg:grid-cols-[0.78fr_1.22fr]">
            <div className="rounded-[1.35rem] bg-skyglass-100/72 p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-skyglass-700/55">Source mode</p>
              <p className="mt-2 text-lg font-semibold text-skyglass-700">
                {licensedSession ? "Licensed book-backed session" : "StoryFlow generated session"}
              </p>
              <p className="mt-2 text-sm leading-6 text-skyglass-700/78">
                {sessionMode === "ai" && licensedSession
                  ? "This A2-B1 lesson was simplified from matching licensed archive pages and tuned for StoryFlow reading."
                  : sessionMode === "offline-theme-fallback" && licensedSession
                    ? "This session used licensed archive search context, then fell back to a simpler StoryFlow lesson for readability."
                    : licensedSession
                      ? "This reading flow is being served from licensed source material stored in your StoryFlow library."
                      : "This session is using StoryFlow-generated reading content without source metadata attached."}
              </p>
            </div>

            <div className="rounded-[1.35rem] border border-skyglass-300/36 bg-white/78 p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-skyglass-700/55">Included sources</p>
              {sessionSources.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {sessionSources.map((source) => (
                    <span
                      key={source.source_id ?? source.source_title ?? source.source_author}
                      className="rounded-full border border-skyglass-300/55 bg-skyglass-50/85 px-3 py-1.5 text-xs text-skyglass-700"
                    >
                      {source.source_title ?? "Licensed source"}
                      {source.source_author ? ` - ${source.source_author}` : ""}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-6 text-skyglass-700/78">
                  No source metadata is attached to this session.
                </p>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {sessionStarted ? (
        <div ref={readerBoardRef}>
          <CreditsReader paragraphs={lessons} />
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </section>
  );
}
