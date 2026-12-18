"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuth } from "@/components/auth-provider";
import { ApiError } from "@/lib/api";

type Mode = "login" | "register";

type PasswordRule = {
  label: string;
  pass: boolean;
};

function passwordRules(password: string): PasswordRule[] {
  return [
    { label: "At least 8 characters", pass: password.length >= 8 },
    { label: "At least 1 uppercase letter", pass: /[A-Z]/.test(password) },
    { label: "At least 1 number", pass: /[0-9]/.test(password) },
    { label: "At least 1 symbol", pass: /[^A-Za-z0-9]/.test(password) },
  ];
}

export function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, loading, isAuthenticated } = useAuth();

  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [debugVerifyUrl, setDebugVerifyUrl] = useState<string | null>(null);

  const title = useMemo(
    () => (mode === "login" ? "Sign in to StoryFlow" : "Create your StoryFlow account"),
    [mode],
  );

  const rules = useMemo(() => passwordRules(password), [password]);
  const passwordStrong = useMemo(() => rules.every((rule) => rule.pass), [rules]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    const requestedMode = searchParams.get("mode");
    const resolved =
      tab === "register" || requestedMode === "register"
        ? "register"
        : tab === "login" || requestedMode === "login"
          ? "login"
          : null;
    if (resolved) {
      setMode(resolved);
      setError(null);
      setSuccess(null);
      setDebugVerifyUrl(null);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, loading, router]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setDebugVerifyUrl(null);
    setBusy(true);

    try {
      if (mode === "login") {
        await login(email, password);
        router.push("/");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (!passwordStrong) {
        setError("Please create a stronger password using all listed rules.");
        return;
      }

      const result = await register(name, email, password);
      if (!result.verification_required) {
        await login(email, password);
        router.push("/");
        return;
      }
      setMode("login");
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setSuccess(result.message);
      setDebugVerifyUrl(result.debug_verify_url ?? null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to continue. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl animate-floatIn">
      <div className="overflow-hidden rounded-[2.4rem] border border-skyglass-300/45 bg-white/78 shadow-[0_24px_55px_rgba(47,92,125,0.14)]">
        <div className="panel-shell p-6 sm:p-8">
          <div className="mb-6 flex gap-2 rounded-full border border-skyglass-300/45 bg-skyglass-100/55 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setSuccess(null);
                setDebugVerifyUrl(null);
              }}
              className={`w-1/2 rounded-full px-4 py-2 text-sm transition ${
                mode === "login"
                  ? "bg-white text-skyglass-700 shadow-[0_10px_22px_rgba(47,92,125,0.12)]"
                  : "text-skyglass-500"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
                setSuccess(null);
                setDebugVerifyUrl(null);
              }}
              className={`w-1/2 rounded-full px-4 py-2 text-sm transition ${
                mode === "register"
                  ? "bg-white text-skyglass-700 shadow-[0_10px_22px_rgba(47,92,125,0.12)]"
                  : "text-skyglass-500"
              }`}
            >
              Register
            </button>
          </div>

          <div className="mb-6">
            <p className="section-kicker">Account flow</p>
            <h1 className="mt-4 font-serif text-4xl leading-tight text-skyglass-700">{title}</h1>
            <p className="mt-4 text-sm leading-7 text-skyglass-700/82">
              Create your account or sign back in to continue your reading streak, custom topic sessions, and
              progress analytics.
            </p>
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            {mode === "register" ? (
              <label className="block text-sm text-skyglass-700">
                Name
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-skyglass-300/55 bg-white/78 px-4 py-3 outline-none transition focus:border-skyglass-500 focus:bg-white"
                  autoComplete="name"
                />
              </label>
            ) : null}

            <label className="block text-sm text-skyglass-700">
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-skyglass-300/55 bg-white/78 px-4 py-3 outline-none transition focus:border-skyglass-500 focus:bg-white"
                autoComplete="email"
              />
            </label>

            <label className="block text-sm text-skyglass-700">
              Password
              <div className="relative mt-1.5">
                <input
                  required
                  minLength={8}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-2xl border border-skyglass-300/55 bg-white/78 px-4 py-3 pr-20 outline-none transition focus:border-skyglass-500 focus:bg-white"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-skyglass-300/60 bg-white/88 px-3 py-1 text-xs text-skyglass-700 hover:bg-skyglass-100"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            {mode === "login" ? (
              <div className="text-right">
                <Link href="/auth/forgot-password" className="text-xs text-skyglass-700 underline underline-offset-2">
                  Forgot your password?
                </Link>
              </div>
            ) : null}

            {mode === "register" ? (
              <>
                <label className="block text-sm text-skyglass-700">
                  Re-enter Password
                  <div className="relative mt-1.5">
                    <input
                      required
                      minLength={8}
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      className="w-full rounded-2xl border border-skyglass-300/55 bg-white/78 px-4 py-3 pr-20 outline-none transition focus:border-skyglass-500 focus:bg-white"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((value) => !value)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      aria-pressed={showConfirmPassword}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-skyglass-300/60 bg-white/88 px-3 py-1 text-xs text-skyglass-700 hover:bg-skyglass-100"
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </label>

                <div className="rounded-[1.6rem] border border-skyglass-200 bg-skyglass-50/72 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skyglass-700">
                    Password Strength
                  </p>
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
              </>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[linear-gradient(135deg,#4f604a_0%,#799173_100%)] px-4 py-3 text-sm font-medium text-white shadow-[0_12px_26px_rgba(79,96,74,0.18)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
            </button>
          </form>

          <div aria-live="polite">
            {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
            {success ? <p className="mt-4 text-sm text-moss-700">{success}</p> : null}
            {debugVerifyUrl ? (
              <p className="mt-2 text-xs text-skyglass-700">
                Verification link:{" "}
                <a href={debugVerifyUrl} className="underline underline-offset-2">
                  open
                </a>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
