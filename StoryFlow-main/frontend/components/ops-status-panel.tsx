"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { fetchOpsStatus } from "@/lib/api";
import type { OpsStatus } from "@/lib/types";

function StatusChip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
        ok
          ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-200"
          : "bg-amber-500/15 text-amber-700 dark:bg-amber-300/15 dark:text-amber-100"
      }`}
    >
      {label}
    </span>
  );
}

function StatusCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-3xl border border-skyglass-300/40 bg-white/75 p-5 shadow-soft dark:border-white/10 dark:bg-white/5">
      <h2 className="text-xs uppercase tracking-[0.22em] text-skyglass-700/70 dark:text-white/60">{title}</h2>
      <div className="mt-4 space-y-3 text-sm leading-7 text-skyglass-700 dark:text-white/85">{children}</div>
    </article>
  );
}

export function OpsStatusPanel() {
  const { accessToken, isAuthenticated, loading, refreshSession } = useAuth();
  const [status, setStatus] = useState<OpsStatus | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    if (!accessToken) {
      setBusy(false);
      return;
    }

    setBusy(true);
    setError(null);

    try {
      let token = accessToken;
      try {
        setStatus(await fetchOpsStatus(token));
      } catch {
        const refreshed = await refreshSession();
        if (!refreshed) {
          setError("Session expired. Please sign in again.");
          setStatus(null);
          return;
        }
        token = refreshed;
        setStatus(await fetchOpsStatus(token));
      }
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Unable to load ops status.";
      setError(message);
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }, [accessToken, refreshSession]);

  useEffect(() => {
    if (!loading) {
      void loadStatus();
    }
  }, [loadStatus, loading]);

  if (loading || busy) {
    return (
      <section className="rounded-3xl border border-skyglass-300/40 bg-white/75 p-6 shadow-soft dark:border-white/10 dark:bg-white/5">
        <p className="text-sm text-skyglass-700 dark:text-white/75">Checking StoryFlow services...</p>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="rounded-3xl border border-skyglass-300/40 bg-white/75 p-6 shadow-soft dark:border-white/10 dark:bg-white/5">
        <h2 className="font-serif text-2xl text-skyglass-700 dark:text-white">Sign In To View Ops Status</h2>
        <p className="mt-3 text-sm leading-7 text-skyglass-700/90 dark:text-white/75">
          This page shows deployment health details for your signed-in session only.
        </p>
        <Link
          href="/auth"
          className="mt-5 inline-flex items-center rounded-full bg-skyglass-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-skyglass-500"
        >
          Open Sign In
        </Link>
      </section>
    );
  }

  if (error || !status) {
    return (
      <section className="rounded-3xl border border-amber-300/50 bg-white/75 p-6 shadow-soft dark:border-amber-200/20 dark:bg-white/5">
        <h2 className="font-serif text-2xl text-skyglass-700 dark:text-white">Ops Status Unavailable</h2>
        <p className="mt-3 text-sm leading-7 text-skyglass-700/90 dark:text-white/75">
          {error ?? "We could not load the current service status."}
        </p>
        <button
          type="button"
          onClick={() => void loadStatus()}
          className="mt-5 inline-flex items-center rounded-full border border-skyglass-300/60 px-4 py-2 text-sm font-medium text-skyglass-700 transition hover:bg-white/80 dark:border-white/15 dark:text-white"
        >
          Retry Status Check
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[1.8rem] border border-skyglass-300/40 bg-white/80 p-6 shadow-soft dark:border-white/10 dark:bg-white/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-moss-700 dark:text-white/60">StoryFlow Ops</p>
            <h1 className="mt-2 font-serif text-3xl text-skyglass-700 dark:text-white sm:text-4xl">Service Status</h1>
          </div>
          <button
            type="button"
            onClick={() => void loadStatus()}
            className="inline-flex items-center rounded-full border border-skyglass-300/60 px-4 py-2 text-sm font-medium text-skyglass-700 transition hover:bg-white/80 dark:border-white/15 dark:text-white"
          >
            Refresh
          </button>
        </div>
        <p className="mt-3 text-sm leading-7 text-skyglass-700/90 dark:text-white/75">
          Last checked {new Date(status.checked_at).toLocaleString()}.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <StatusCard title="Application">
          <div className="flex flex-wrap gap-2">
            <StatusChip ok={status.app.public_app_url_configured} label={status.app.public_app_url_configured ? "Public URL ready" : "Public URL missing"} />
            <StatusChip ok={!status.app.email_verification_required} label={status.app.email_verification_required ? "Email verification on" : "Email verification off"} />
          </div>
        </StatusCard>


        <StatusCard title="Email Delivery">
          <div className="flex flex-wrap gap-2">
            <StatusChip ok={status.email.enabled} label={status.email.enabled ? `Provider: ${status.email.provider}` : "Email disabled"} />
            <StatusChip ok={status.email.sender_valid} label={status.email.sender_valid ? "Sender valid" : "Sender invalid"} />
          </div>
          <p>Sender domain: {status.email.sender_domain ?? "not configured"}</p>
        </StatusCard>

        <StatusCard title="AI Generation">
          <div className="flex flex-wrap gap-2">
            <StatusChip ok={status.ai.enabled} label={status.ai.enabled ? "OpenAI enabled" : "OpenAI disabled"} />
            <StatusChip
              ok={status.ai.moderation_fail_closed}
              label={status.ai.moderation_fail_closed ? "Moderation fail closed" : "Moderation can fail open"}
            />
          </div>
          <p>Primary model: {status.ai.model ?? "not configured"}</p>
          <p>Fallback model: {status.ai.fallback_model ?? "not configured"}</p>
          <p>Moderation model: {status.ai.moderation_model ?? "not configured"}</p>
        </StatusCard>

        <StatusCard title="Rate Limiter">
          <div className="flex flex-wrap gap-2">
            <StatusChip ok={status.rate_limiter.shared_required} label={status.rate_limiter.shared_required ? "Shared limiter required" : "Local fallback allowed"} />
            <StatusChip ok={Boolean(status.rate_limiter.trusted_proxy_header) || status.rate_limiter.shared_required} label={status.rate_limiter.trusted_proxy_header ? `Proxy header: ${status.rate_limiter.trusted_proxy_header}` : "Proxy header default"} />
          </div>
          <p>
            Production mode uses an in-memory rate limiter to mitigate traffic spikes and prevent resource exhaustion.
          </p>
        </StatusCard>
      </div>
    </section>
  );
}
