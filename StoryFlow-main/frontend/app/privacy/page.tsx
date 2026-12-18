import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How StoryFlow collects, uses, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-6 animate-floatIn">
      <header className="panel-shell rounded-[2.4rem] p-6 sm:p-8">
        <p className="section-kicker">Trust and data use</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-skyglass-700 sm:text-5xl">Privacy Policy</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-skyglass-700/84 sm:text-base">
          This page explains what StoryFlow collects, why it is collected, and how that information supports the
          reading product experience.
        </p>
        <p className="mt-3 text-sm text-skyglass-700/72">Last updated: March 12, 2026</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="panel-dark rounded-[2.1rem] p-6 text-white">
          <p className="text-xs uppercase tracking-[0.22em] text-white/60">Privacy summary</p>
          <div className="mt-4 space-y-3">
            <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
              <p className="text-sm font-medium">We collect only what the product needs.</p>
              <p className="mt-2 text-sm leading-6 text-white/76">That includes account identity, progress, streaks, and reminder settings.</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
              <p className="text-sm font-medium">AI requests are limited to generation context.</p>
              <p className="mt-2 text-sm leading-6 text-white/76">Passwords and secret tokens are not intentionally sent to AI providers.</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
              <p className="text-sm font-medium">Security controls are part of the product.</p>
              <p className="mt-2 text-sm leading-6 text-white/76">Secure cookies, token handling, and rate limiting are used to protect accounts.</p>
            </div>
          </div>
        </aside>

        <article className="panel-shell space-y-4 rounded-[2.1rem] p-6 text-sm leading-7 text-skyglass-700/88">
          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">1. Data we collect</h2>
            <p className="mt-3">
              StoryFlow collects account data such as name and email, learning activity such as reading completion,
              streak and progress metrics, and reminder settings so the product can deliver daily English learning
              features.
            </p>
          </section>

          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">2. AI generation context</h2>
            <p className="mt-3">
              When AI story generation is used, your selected topic and generation context may be sent to third-party
              AI providers configured by StoryFlow. We do not intentionally send passwords or authentication secrets to
              AI providers.
            </p>
          </section>

          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">3. Protection and deletion</h2>
            <p className="mt-3">
              We use authentication tokens, secure cookies, and rate limiting to protect accounts. You can request
              account deletion by contacting the StoryFlow support channel and your personal data will be removed from
              active systems where applicable.
            </p>
          </section>

          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">4. Policy acceptance</h2>
            <p className="mt-3">
              By using StoryFlow, you agree to this policy and the processing needed to deliver the app experience,
              including analytics and reminder features.
            </p>
          </section>
        </article>
      </div>
    </section>
  );
}
