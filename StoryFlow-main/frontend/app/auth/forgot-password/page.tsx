"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { ApiError, requestPasswordReset } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [debugResetUrl, setDebugResetUrl] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    setDebugResetUrl(null);

    try {
      const result = await requestPasswordReset(email);
      setMessage(result.message);
      setDebugResetUrl(result.debug_reset_url ?? null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to process password reset right now.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl animate-floatIn">
      <div className="grid overflow-hidden rounded-[2.4rem] border border-skyglass-300/45 bg-white/78 shadow-[0_24px_55px_rgba(47,92,125,0.14)] lg:grid-cols-[0.88fr_1.12fr]">
        <aside className="panel-dark relative overflow-hidden p-6 text-white sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(236,184,118,0.18),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(110,167,206,0.18),transparent_36%)]" />
          <div className="relative space-y-6">
            <p className="text-xs uppercase tracking-[0.24em] text-white/60">Account Recovery</p>
            <div>
              <h1 className="font-serif text-4xl leading-tight">Forgot Password</h1>
              <p className="mt-4 text-sm leading-7 text-white/74">
                We&apos;ll send a secure reset link to your email so you can get back to your daily reading flow
                without losing momentum.
              </p>
            </div>
            <div className="story-divider bg-white/16" />
            <div className="space-y-3">
              <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-white/56">What happens next</p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  If the address belongs to a StoryFlow account, we send a one-time reset link with a limited lifetime.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-white/56">Security note</p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  The recovery flow avoids exposing whether an email is registered beyond the safe response handling.
                </p>
              </div>
            </div>
          </div>
        </aside>

        <div className="panel-shell p-6 sm:p-8">
          <p className="section-kicker">Password reset request</p>
          <p className="mt-4 text-sm leading-7 text-skyglass-700/82">
            Enter your email. If an account exists, we will send a reset link.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <label className="block text-sm text-skyglass-700">
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-skyglass-300/55 bg-white/80 px-4 py-3 outline-none transition focus:border-skyglass-500 focus:bg-white"
                autoComplete="email"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-4 py-3 text-sm font-medium text-white transition hover:brightness-105 disabled:opacity-70"
            >
              {busy ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          {message ? <p className="mt-4 text-sm text-moss-700">{message}</p> : null}
          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
          {debugResetUrl ? (
            <p className="mt-2 text-xs text-skyglass-700">
              Debug reset link:{" "}
              <a href={debugResetUrl} className="underline underline-offset-2">
                open
              </a>
            </p>
          ) : null}

          <Link href="/auth" className="mt-5 inline-block text-xs text-skyglass-700 underline underline-offset-2">
            Back to Login
          </Link>
        </div>
      </div>
    </section>
  );
}
