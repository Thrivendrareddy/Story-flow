import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "StoryFlow terms for account usage, content use, and platform responsibility.",
};

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-6 animate-floatIn">
      <header className="panel-shell rounded-[2.4rem] p-6 sm:p-8">
        <p className="section-kicker">Platform responsibilities</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-skyglass-700 sm:text-5xl">Terms of Use</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-skyglass-700/84 sm:text-base">
          These terms explain how StoryFlow should be used, what users are responsible for, and how the platform
          handles educational content.
        </p>
        <p className="mt-3 text-sm text-skyglass-700/72">Last updated: March 12, 2026</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="panel-dark rounded-[2.1rem] p-6 text-white">
          <p className="text-xs uppercase tracking-[0.22em] text-white/60">Terms summary</p>
          <div className="mt-4 space-y-3">
            <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
              <p className="text-sm font-medium">Use StoryFlow for learning, not abuse.</p>
              <p className="mt-2 text-sm leading-6 text-white/76">The product is built for personal English growth and respectful use.</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
              <p className="text-sm font-medium">Your account security still matters.</p>
              <p className="mt-2 text-sm leading-6 text-white/76">You are responsible for your credentials and actions under your account.</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/14 bg-white/8 p-4">
              <p className="text-sm font-medium">AI output is educational, not professional advice.</p>
              <p className="mt-2 text-sm leading-6 text-white/76">Always use judgment and do not treat generated content as legal, medical, or financial guidance.</p>
            </div>
          </div>
        </aside>

        <article className="panel-shell space-y-4 rounded-[2.1rem] p-6 text-sm leading-7 text-skyglass-700/88">
          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">1. Intended use</h2>
            <p className="mt-3">
              StoryFlow is provided for personal English learning. You are responsible for keeping your account
              credentials secure and for activities performed under your account.
            </p>
          </section>

          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">2. Acceptable behavior</h2>
            <p className="mt-3">
              All lessons and generated text are educational content. Do not use StoryFlow for illegal activity,
              abuse, or harassment. We may suspend accounts that violate platform safety and usage rules.
            </p>
          </section>

          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">3. AI-generated content</h2>
            <p className="mt-3">
              AI-assisted stories are generated dynamically and may vary by topic and day. You should review generated
              content with personal judgment and avoid treating it as legal, medical, or financial advice.
            </p>
          </section>

          <section className="rounded-[1.6rem] border border-skyglass-300/34 bg-white/74 p-5">
            <h2 className="font-serif text-2xl text-skyglass-700">4. Updates to terms</h2>
            <p className="mt-3">
              By using StoryFlow, you agree to these terms and our Privacy Policy. We may update terms over time and
              will post the latest version on this page.
            </p>
          </section>
        </article>
      </div>
    </section>
  );
}
