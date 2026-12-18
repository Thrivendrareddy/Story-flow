"use client";

import Link from "next/link";
import { useMemo } from "react";

import { useAuth } from "@/components/auth-provider";
import { MobileInstallPrompt } from "@/components/mobile-install-prompt";

const REFLECTION_LINES = [
  "Strong words come from calm thinking.",
  "Good listening is also powerful communication.",
  "Small effort every day beats perfect effort once.",
  "Respect makes every conversation more mature.",
  "Courage starts with one honest sentence.",
];

function hashSeed(seed: string): number {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export default function HomePage() {
  const { user, isAuthenticated, loading } = useAuth();
  const showAuthenticatedHome = isAuthenticated && !loading;

  const reflectionLine = useMemo(() => {
    const seed = user?.user_id ?? "guest";
    return REFLECTION_LINES[hashSeed(seed) % REFLECTION_LINES.length] ?? REFLECTION_LINES[0];
  }, [user?.user_id]);

  if (!showAuthenticatedHome) {
    return (
      <section className="space-y-5 animate-floatIn sm:space-y-8">
        <div className="hidden sm:block">
          <MobileInstallPrompt compact />
        </div>

        <div className="panel-shell relative overflow-hidden rounded-[2rem] p-5 sm:rounded-[2.4rem] sm:p-8">
          <div className="absolute inset-x-0 top-0 h-32 bg-[radial-gradient(circle_at_top_left,rgba(236,184,118,0.22),transparent_55%),radial-gradient(circle_at_top_right,rgba(110,167,206,0.18),transparent_52%)]" />
          <div className="relative flex min-h-[calc(100dvh-12.5rem)] flex-col justify-between space-y-5 sm:min-h-0 sm:space-y-6">
            <p className="section-kicker">Daily English Reflection</p>

            <div className="max-w-3xl space-y-4">
              <h1 className="font-serif text-4xl leading-[0.98] tracking-[-0.03em] text-skyglass-700 sm:text-6xl xl:text-7xl">
                StoryFlow
                <span className="mt-3 block text-xl font-normal leading-snug tracking-normal text-moss-700 sm:mt-4 sm:text-3xl">
                  Original life lessons, cinematic pacing, and a calmer way to grow your English every day.
                </span>
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-skyglass-700/88 sm:text-lg sm:leading-8">
                Read short paragraphs that rise like ending credits. The experience is designed to improve reading
                rhythm, emotional intelligence, and communication maturity without overwhelming the learner.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/auth?tab=register"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-6 py-3 text-sm font-medium text-white shadow-[0_16px_28px_rgba(47,92,125,0.2)] transition hover:brightness-105"
              >
                Start Learning
              </Link>
              <Link
                href="/auth?tab=register"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-moss-700/70 bg-white/72 px-6 py-3 text-sm font-medium text-moss-700 transition hover:bg-moss-100"
              >
                Create Account
              </Link>
            </div>

            <div className="grid gap-3 sm:hidden">
              <div className="panel-muted rounded-[1.5rem] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-skyglass-700/56">Phone-first flow</p>
                <p className="mt-2 text-sm leading-6 text-skyglass-700/82">
                  Install it, open it fast, and start one calm reading session without extra clutter.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5 animate-floatIn sm:space-y-7">
      <div className="hidden sm:block">
        <MobileInstallPrompt compact />
      </div>

      <header className="panel-shell relative overflow-hidden rounded-[2rem] p-5 sm:rounded-[2.5rem] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(236,184,118,0.2),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(110,167,206,0.18),transparent_42%)]" />
        <div className="relative grid gap-5 sm:gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="section-kicker">Your learning space</p>
            <h1 className="mt-4 font-serif text-3xl leading-tight text-skyglass-700 sm:text-5xl">
              Welcome back, {user?.name?.split(" ")[0] ?? "Learner"}
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-skyglass-700/88 sm:text-lg sm:leading-8">
              {reflectionLine} Today is a good day to read slowly, stay present, and practice stronger expression
              through one focused StoryFlow session.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/learn?autostart=1"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-6 py-3 text-sm font-medium text-white shadow-[0_16px_28px_rgba(47,92,125,0.18)] transition hover:brightness-105"
              >
                Start Reading
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-moss-700/70 bg-white/72 px-6 py-3 text-sm font-medium text-moss-700 transition hover:bg-moss-100"
              >
                View Progress
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-3 sm:hidden">
        <Link href="/learn?autostart=1" className="panel-muted rounded-[1.6rem] p-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-skyglass-700/56">Quick launch</p>
          <p className="mt-2 text-lg font-semibold text-skyglass-700">Open today&apos;s reader</p>
          <p className="mt-1 text-sm text-skyglass-700/76">Start the rolling lesson immediately.</p>
        </Link>
        <Link href="/learn" className="panel-muted rounded-[1.6rem] p-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-skyglass-700/56">Topic mode</p>
          <p className="mt-2 text-lg font-semibold text-skyglass-700">Generate from a topic</p>
          <p className="mt-1 text-sm text-skyglass-700/76">Use stored books and AI-backed simplification.</p>
        </Link>
      </section>
    </section>
  );
}
