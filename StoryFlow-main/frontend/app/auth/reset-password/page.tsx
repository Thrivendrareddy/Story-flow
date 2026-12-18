"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { ApiError, resetPassword } from "@/lib/api";

function passwordRules(password: string) {
  return [
    { label: "At least 8 characters", pass: password.length >= 8 },
    { label: "At least 1 uppercase letter", pass: /[A-Z]/.test(password) },
    { label: "At least 1 number", pass: /[0-9]/.test(password) },
    { label: "At least 1 symbol", pass: /[^A-Za-z0-9]/.test(password) },
  ];
}

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const rules = useMemo(() => passwordRules(password), [password]);
  const strong = useMemo(() => rules.every((rule) => rule.pass), [rules]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token) {
      setError("Reset token is missing.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!strong) {
      setError("Please create a stronger password using all listed rules.");
      return;
    }

    setBusy(true);
    try {
      const result = await resetPassword(token, password);
      setSuccess(result.message);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to reset password right now.");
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
            <p className="text-xs uppercase tracking-[0.24em] text-white/60">Secure credential update</p>
            <div>
              <h1 className="font-serif text-4xl leading-tight">Reset Password</h1>
              <p className="mt-4 text-sm leading-7 text-white/74">
                Create a new secure password for your StoryFlow account and return to your reading habit without
                friction.
              </p>
            </div>
            <div className="story-divider bg-white/16" />
            <div className="space-y-3">
              <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-white/56">Recommended setup</p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Use a strong phrase with uppercase letters, numbers, and symbols so your account stays protected.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-white/56">Token requirement</p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  This page needs a valid reset link token. If it expired, request a new email and try again.
                </p>
              </div>
            </div>
          </div>
        </aside>

        <div className="panel-shell p-6 sm:p-8">
          <p className="section-kicker">New password</p>
          <p className="mt-4 text-sm leading-7 text-skyglass-700/82">Create a new secure password for your StoryFlow account.</p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <label className="block text-sm text-skyglass-700">
              New password
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-skyglass-300/55 bg-white/80 px-4 py-3 outline-none transition focus:border-skyglass-500 focus:bg-white"
                autoComplete="new-password"
              />
            </label>
            <label className="block text-sm text-skyglass-700">
              Confirm password
              <input
                required
                minLength={8}
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-skyglass-300/55 bg-white/80 px-4 py-3 outline-none transition focus:border-skyglass-500 focus:bg-white"
                autoComplete="new-password"
              />
            </label>

            <div className="rounded-[1.6rem] border border-skyglass-200 bg-skyglass-50/72 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-skyglass-700">Password Strength</p>
              <ul className="mt-3 grid gap-2 text-sm text-skyglass-700 sm:grid-cols-2">
                {rules.map((rule) => (
                  <li
                    key={rule.label}
                    className={`rounded-full border px-3 py-2 ${
                      rule.pass
                        ? "border-moss-500/35 bg-moss-100/75 text-moss-700"
                        : "border-skyglass-200 bg-white/65 text-skyglass-700"
                    }`}
                  >
                    {rule.pass ? "OK" : "NO"} - {rule.label}
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-4 py-3 text-sm font-medium text-white transition hover:brightness-105 disabled:opacity-70"
            >
              {busy ? "Resetting..." : "Reset Password"}
            </button>
          </form>

          {success ? <p className="mt-4 text-sm text-moss-700">{success}</p> : null}
          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

          <Link href="/auth" className="mt-5 inline-block text-xs text-skyglass-700 underline underline-offset-2">
            Back to Login
          </Link>
        </div>
      </div>
    </section>
  );
}
