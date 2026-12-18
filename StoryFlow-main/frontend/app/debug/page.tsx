import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Debug Checklist",
  description: "Quick checklist to verify browser extension injected console errors.",
  robots: {
    index: false,
    follow: false,
  },
};

const CHECKLIST = [
  "Open StoryFlow in an Incognito window with all extensions disabled.",
  "Hard refresh the page (Cmd+Shift+R on macOS / Ctrl+F5 on Windows).",
  "Open DevTools Console and check if ERR_BLOCKED_BY_CLIENT still appears.",
  "If the error disappears, enable extensions one-by-one to find the injector.",
  "Keep production demos on a clean browser profile with no extra extensions.",
];

const SIGNS_OF_EXTENSION_INJECTION = [
  "Console stack traces point to a generic main.js not in this repository.",
  "Requests fail with net::ERR_BLOCKED_BY_CLIENT.",
  "Blocked domains include analytics endpoints unrelated to StoryFlow features.",
];

const SOURCE_CHECKLIST = [
  "Open the Learn page and start a session.",
  "Look for the Session Source panel above the scrolling reader.",
  "If the session is book-backed, you should see one or more licensed source chips with title and author.",
  "If you are inspecting the API, /api/v1/content/daily now returns source_id, source_title, source_author, licensed, and chunk_index when present.",
];

export default function DebugChecklistPage() {
  return (
    <section className="mx-auto max-w-4xl space-y-6 animate-floatIn">
      <header className="rounded-[1.8rem] border border-skyglass-300/40 bg-white/80 p-6 shadow-soft">
        <p className="text-xs uppercase tracking-[0.22em] text-moss-700">StoryFlow Debug</p>
        <h1 className="mt-2 font-serif text-3xl text-skyglass-700 sm:text-4xl">Console Error Checklist</h1>
        <p className="mt-3 text-sm leading-7 text-skyglass-700/90">
          Use this checklist when you see errors like <code>net::ERR_BLOCKED_BY_CLIENT</code>. In most cases, those
          requests are injected by browser extensions or privacy tooling, not by StoryFlow application code.
        </p>
        <div className="mt-5">
          <Link
            href="/debug/ops"
            className="inline-flex items-center rounded-full border border-skyglass-300/60 px-4 py-2 text-sm font-medium text-skyglass-700 transition hover:bg-white/80"
          >
            Open Ops Status
          </Link>
        </div>
      </header>

      <article className="rounded-3xl border border-skyglass-300/40 bg-white/75 p-6 shadow-soft">
        <h2 className="font-serif text-2xl text-skyglass-700">Quick Checklist</h2>
        <ol className="mt-4 space-y-3 text-sm leading-7 text-skyglass-700">
          {CHECKLIST.map((step) => (
            <li key={step} className="rounded-xl bg-white/70 px-4 py-3">
              {step}
            </li>
          ))}
        </ol>
      </article>

      <article className="rounded-3xl border border-skyglass-300/40 bg-white/75 p-6 shadow-soft">
        <h2 className="font-serif text-2xl text-skyglass-700">How To Recognize It</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-skyglass-700">
          {SIGNS_OF_EXTENSION_INJECTION.map((item) => (
            <li key={item} className="rounded-xl bg-white/70 px-4 py-3">
              {item}
            </li>
          ))}
        </ul>
      </article>

      <article className="rounded-3xl border border-skyglass-300/40 bg-white/75 p-6 shadow-soft">
        <h2 className="font-serif text-2xl text-skyglass-700">Book Session Metadata Check</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-skyglass-700">
          {SOURCE_CHECKLIST.map((item) => (
            <li key={item} className="rounded-xl bg-white/70 px-4 py-3">
              {item}
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
