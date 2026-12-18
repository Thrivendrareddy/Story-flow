"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { ReminderSettings } from "@/components/reminder-settings";
import { fetchAnalyticsOverview, fetchProgressSummary } from "@/lib/api";
import type { AnalyticsOverview, ProgressSummary } from "@/lib/types";

const AnalyticsCharts = dynamic(
  () => import("@/components/analytics-charts").then((module) => module.AnalyticsCharts),
  {
    ssr: false,
    loading: () => <p className="text-sm text-skyglass-700">Loading charts...</p>,
  },
);

export default function DashboardPage() {
  const { user, accessToken, isAuthenticated, loading, refreshSession } = useAuth();

  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      if (!accessToken) {
        setBusy(false);
        return;
      }

      setBusy(true);
      setError(null);

      try {
        const [summaryResponse, analyticsResponse] = await Promise.all([
          fetchProgressSummary(accessToken),
          fetchAnalyticsOverview(accessToken),
        ]);
        setSummary(summaryResponse);
        setAnalytics(analyticsResponse);
      } catch {
        const refreshed = await refreshSession();
        if (!refreshed) {
          setError("Session expired. Please login again.");
          setBusy(false);
          return;
        }

        try {
          const [summaryResponse, analyticsResponse] = await Promise.all([
            fetchProgressSummary(refreshed),
            fetchAnalyticsOverview(refreshed),
          ]);
          setSummary(summaryResponse);
          setAnalytics(analyticsResponse);
        } catch (inner) {
          const message = inner instanceof Error ? inner.message : "Could not load progress";
          setError(message);
        }
      } finally {
        setBusy(false);
      }
    };

    if (isAuthenticated) {
      void loadDashboard();
    }
  }, [accessToken, isAuthenticated, refreshSession]);

  if (loading || busy) {
    return <p className="text-sm text-skyglass-700">Loading your dashboard...</p>;
  }

  if (!isAuthenticated) {
    return (
      <section className="panel-shell rounded-[2.2rem] p-6">
        <p className="section-kicker">Progress intelligence</p>
        <h1 className="mt-4 font-serif text-4xl text-skyglass-700">Track Your Growth</h1>
        <p className="mt-3 text-sm leading-7 text-skyglass-700/82">
          Sign in to unlock streak history, reading graphs, reminder settings, and a clearer view of your learning
          consistency.
        </p>
        <Link
          href="/auth"
          className="mt-5 inline-flex rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-5 py-2.5 text-sm text-white transition hover:brightness-105"
        >
          Open Account
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6 animate-floatIn">
      {summary ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <article className="metric-card p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">Current Streak</p>
            <p className="mt-2 text-2xl font-semibold text-moss-700">{summary.current_streak}</p>
            <p className="mt-1.5 text-xs text-skyglass-700/74">Your active learning chain right now.</p>
          </article>
          <article className="metric-card p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">Longest Streak</p>
            <p className="mt-2 text-2xl font-semibold text-moss-700">{summary.longest_streak}</p>
            <p className="mt-1.5 text-xs text-skyglass-700/74">Your best run so far.</p>
          </article>
          <article className="metric-card p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">Total Paragraphs</p>
            <p className="mt-2 text-2xl font-semibold text-moss-700">{summary.total_paragraphs_read}</p>
            <p className="mt-1.5 text-xs text-skyglass-700/74">How much StoryFlow text you have absorbed.</p>
          </article>
          <article className="metric-card p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">Words Read</p>
            <p className="mt-2 text-2xl font-semibold text-moss-700">{summary.total_words_read ?? 0}</p>
            <p className="mt-1.5 text-xs text-skyglass-700/74">Vocabulary exposure through daily repetition.</p>
          </article>
          <article className="metric-card p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">Reading Time</p>
            <p className="mt-2 text-2xl font-semibold text-moss-700">
              {Math.round((summary.total_reading_seconds ?? 0) / 60)}m
            </p>
            <p className="mt-1.5 text-xs text-skyglass-700/74">Minutes spent in focused reading flow.</p>
          </article>
          <article className="metric-card p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">Completion Rate</p>
            <p className="mt-2 text-2xl font-semibold text-moss-700">
              {Math.round((summary.completion_rate ?? 0) * 100)}%
            </p>
            <p className="mt-1.5 text-xs text-skyglass-700/74">How often you fully close a reading session.</p>
          </article>
        </div>
      ) : null}

      {analytics ? <AnalyticsCharts analytics={analytics} /> : null}

      {analytics ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <article className="panel-muted rounded-[1.5rem] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">AI Requests Today</p>
            <p className="mt-2 text-xl font-semibold text-moss-700">{analytics.ai_requests_today ?? 0}</p>
          </article>
          <article className="panel-muted rounded-[1.5rem] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">AI Requests (30d)</p>
            <p className="mt-2 text-xl font-semibold text-moss-700">{analytics.ai_requests_last_30_days ?? 0}</p>
          </article>
          <article className="panel-muted rounded-[1.5rem] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-skyglass-500">Estimated AI Cost (30d)</p>
            <p className="mt-2 text-xl font-semibold text-moss-700">
              ${(analytics.estimated_ai_cost_usd ?? 0).toFixed(3)}
            </p>
          </article>
        </div>
      ) : null}

      {accessToken && user ? <ReminderSettings token={accessToken} defaultEmail={user.email} /> : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </section>
  );
}
