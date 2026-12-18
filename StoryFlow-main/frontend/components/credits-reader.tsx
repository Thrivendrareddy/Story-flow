"use client";

import { useMemo, useState, type CSSProperties } from "react";

import type { LearningContent } from "@/lib/types";

type CreditsReaderProps = {
  paragraphs: LearningContent[];
  immersive?: boolean;
  onExit?: () => void;
};

const VOCABULARY: Record<string, string> = {
  courage: "The strength to do what is right even when you feel afraid.",
  loyalty: "Staying faithful and supportive to people who trust you.",
  empathy: "Understanding and sharing someone else's feelings.",
  respect: "Treating others with care, value, and good behavior.",
  mature: "Showing calm, responsible behavior in difficult moments.",
  discipline: "Doing what is needed regularly, even when motivation is low.",
  wisdom: "Good judgment built from learning and experience.",
  kindness: "Choosing to be caring and helpful to others.",
  responsibility: "Owning your actions and doing your duties well.",
  leadership: "Guiding others with clarity, example, and fairness.",
  patience: "Staying calm while waiting or facing slow progress.",
  trust: "Believing someone is honest, reliable, and safe.",
  honest: "Truthful and real in words and actions.",
  focus: "Keeping your attention on what matters most.",
  growth: "Gradual improvement through learning and effort.",
};

function normalizeWord(value: string): string {
  return value.toLowerCase().replace(/[^a-z'-]/g, "");
}

function renderParagraphText(
  text: string,
  onSelect: (word: string) => void,
) {
  const parts = text.split(/(\b[A-Za-z][A-Za-z'-]*\b)/g);
  return parts.map((part, index) => {
    const normalized = normalizeWord(part);
    const definition = VOCABULARY[normalized];
    if (!definition) {
      return <span key={`${part}-${index}`}>{part}</span>;
    }
    return (
      <button
        key={`${part}-${index}`}
        type="button"
        onClick={() => onSelect(normalized)}
        className="mx-[1px] rounded px-1 text-skyglass-700 underline decoration-dotted underline-offset-4 transition hover:bg-skyglass-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-skyglass-500"
        aria-label={`Define ${normalized}`}
      >
        {part}
      </button>
    );
  });
}

export function CreditsReader({ paragraphs, immersive = false, onExit }: CreditsReaderProps) {
  const [paused, setPaused] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const durationClass = useMemo(() => {
    if (paragraphs.length <= 4) {
      return "credits-speed-short";
    }
    if (paragraphs.length <= 8) {
      return "credits-speed-medium";
    }
    return "credits-speed-long";
  }, [paragraphs.length]);

  const animationKey = useMemo(
    () => paragraphs.map((item) => `${item.content_id}:${item.paragraph_text.slice(0, 24)}`).join("|"),
    [paragraphs],
  );

  const creditsMotionStyle = useMemo<CSSProperties>(
    () =>
      ({
        "--credits-start": immersive ? "38%" : "6%",
        "--credits-end": immersive ? "-118%" : "-120%",
      }) as CSSProperties,
    [immersive],
  );

  if (!paragraphs.length) {
    return (
      <div className="panel-shell rounded-[2rem] p-6 text-skyglass-700">
        No lessons found for today.
      </div>
    );
  }

  return (
    <section className={immersive ? "space-y-3 reader-focus-reader" : "space-y-4"}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {immersive ? (
          <div className="reader-focus-toolbar flex w-full items-center justify-between gap-3 rounded-[1.4rem] border border-white/10 bg-[rgba(7,18,28,0.78)] px-3 py-2.5 text-white shadow-[0_18px_45px_rgba(7,18,28,0.28)] backdrop-blur-xl">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/55">Reader Mode</p>
              <p className="mt-1 truncate text-sm font-medium text-white/92">StoryFlow immersive reading</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/12 bg-white/8 px-4 py-2 text-sm text-white transition hover:bg-white/14"
              >
                {paused ? "Resume" : "Pause"}
              </button>
              {onExit ? (
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/12 bg-white/8 px-4 py-2 text-sm text-white transition hover:bg-white/14"
                >
                  Exit
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-skyglass-700/56">Reading stage</p>
              <h2 className="mt-2 font-serif text-2xl text-skyglass-700 sm:text-3xl">Cinematic Reading Flow</h2>
            </div>
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              className="inline-flex min-h-10 items-center justify-center self-start rounded-full border border-skyglass-300/70 bg-white/70 px-4 py-2 text-sm text-skyglass-700 transition hover:bg-skyglass-100"
            >
              {paused ? "Resume" : "Pause"}
            </button>
          </>
        )}
      </div>

      <div
        className={`panel-dark relative overflow-hidden text-white shadow-[0_26px_54px_rgba(30,54,70,0.22)] ${
          immersive ? "rounded-[1.65rem] p-2.5 sm:rounded-[1.9rem] sm:p-3" : "rounded-[1.8rem] p-3 sm:rounded-[2.2rem] sm:p-4"
        }`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_26%),radial-gradient(circle_at_bottom,rgba(236,184,118,0.08),transparent_32%)]" />
        <div className="relative flex items-center justify-between px-2 pb-3 pt-1 text-[11px] uppercase tracking-[0.22em] text-white/55">
          <span>{immersive ? "Focused scroll" : "Slow scroll mode"}</span>
          <span>{paragraphs.length} paragraphs</span>
        </div>
        <div
          className={`credits-mask relative overflow-hidden border border-white/10 bg-[linear-gradient(180deg,rgba(250,245,236,0.98)_0%,rgba(247,241,231,0.96)_100%)] ${
            immersive
              ? "h-[64dvh] rounded-[1.3rem] p-3 sm:h-[72vh] sm:rounded-[1.55rem] sm:p-4"
              : "h-[62dvh] rounded-[1.45rem] p-3 sm:h-[68vh] sm:rounded-[1.7rem] sm:p-4"
          }`}
        >
        <div
          key={animationKey}
          style={creditsMotionStyle}
          className={[
            "animate-credits",
            "space-y-9",
            "px-2 sm:px-3",
            "pb-20",
            durationClass,
            paused ? "credits-paused" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {paragraphs.map((item) => (
            <article key={item.content_id} className="mx-auto max-w-2xl text-center">
              <p className="text-base leading-8 text-skyglass-700 sm:text-[1.15rem] sm:leading-9">
                {renderParagraphText(item.paragraph_text, setSelectedWord)}
              </p>
            </article>
          ))}
        </div>
      </div>
      </div>

      <div className={`panel-shell ${immersive ? "rounded-[1.6rem] p-3.5" : "rounded-[2rem] p-4"}`}>
        <p className="text-xs uppercase tracking-[0.16em] text-skyglass-600">Vocabulary Click-to-Define</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {Object.keys(VOCABULARY).map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => setSelectedWord(word)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                selectedWord === word
                  ? "border-skyglass-500 bg-skyglass-100 text-skyglass-700"
                  : "border-skyglass-300 text-skyglass-700 hover:bg-skyglass-50"
              }`}
              aria-label={`Show definition for ${word}`}
            >
              {word}
            </button>
          ))}
        </div>
        {selectedWord ? (
          <p className="mt-3 text-sm text-skyglass-700">
            <strong>{selectedWord}:</strong> {VOCABULARY[selectedWord]}
          </p>
        ) : (
          <p className="mt-3 text-sm text-skyglass-700/80">Click any highlighted word to see its simple meaning.</p>
        )}
      </div>
    </section>
  );
}
