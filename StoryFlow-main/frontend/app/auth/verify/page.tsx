"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { ApiError, verifyEmailToken } from "@/lib/api";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("Verification token is missing.");
      return;
    }

    const run = async () => {
      setBusy(true);
      setError(null);
      setMessage(null);
      try {
        const result = await verifyEmailToken(token);
        setMessage(result.message);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Unable to verify email right now.");
        }
      } finally {
        setBusy(false);
      }
    };

    void run();
  }, [token]);

  return (
    <section className="mx-auto max-w-4xl animate-floatIn">
      <div className="grid overflow-hidden rounded-[2.4rem] border border-skyglass-300/45 bg-white/78 shadow-[0_24px_55px_rgba(47,92,125,0.14)] lg:grid-cols-[0.88fr_1.12fr]">
        <aside className="panel-dark relative overflow-hidden p-6 text-white sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(236,184,118,0.18),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(110,167,206,0.18),transparent_36%)]" />
          <div className="relative space-y-6">
            <p className="text-xs uppercase tracking-[0.24em] text-white/60">Email confirmation</p>
            <div>
              <h1 className="font-serif text-4xl leading-tight">Verify Email</h1>
              <p className="mt-4 text-sm leading-7 text-white/74">
                We&apos;re confirming your StoryFlow account email so streaks, reminders, and account recovery stay
                protected.
              </p>
            </div>
            <div className="story-divider bg-white/16" />
            <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-white/56">Why this matters</p>
              <p className="mt-2 text-sm leading-6 text-white/80">
                Verified email helps secure login flows and makes sure reminder or recovery messages reach the right
                person.
              </p>
            </div>
          </div>
        </aside>

        <div className="panel-shell p-6 sm:p-8">
          <p className="section-kicker">Verification status</p>
          <p className="mt-4 text-sm leading-7 text-skyglass-700/82">We are confirming your StoryFlow account email.</p>

          <div className="mt-6 rounded-[1.8rem] border border-skyglass-300/40 bg-white/76 p-5">
            {busy ? <p className="text-sm text-skyglass-700">Verifying...</p> : null}
            {message ? <p className="text-sm text-moss-700">{message}</p> : null}
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            {!busy && !message && !error ? (
              <p className="text-sm text-skyglass-700/78">Waiting for verification response...</p>
            ) : null}
          </div>

          <Link href="/auth" className="mt-5 inline-block text-xs text-skyglass-700 underline underline-offset-2">
            Continue to Login
          </Link>
        </div>
      </div>
    </section>
  );
}
