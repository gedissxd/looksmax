"use client";

import Link from "next/link";
import { DayGrid } from "@/components/DayGrid";
import { useAppState } from "@/lib/store";

// A believable two-and-a-half weeks of progress for the preview grid.
const PREVIEW_FILL = [
  1, 1, 0.8, 1, 1, 0.6, 1, 1, 1, 0.9, 1, 0.7, 1, 1, 1, 1, 0.4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];
const PREVIEW_DAY = 17;
const PREVIEW_COMPLETE = PREVIEW_FILL.filter((f) => f === 1).length;

const STEPS = [
  {
    title: "Answer six quick questions",
    text: "Your goals, skin, hair, body, budget, and how much time you really have.",
  },
  {
    title: "Get your five biggest wins",
    text: "The changes with the most payoff for you, ranked, with what they cost.",
  },
  {
    title: "Tick off each day for 30 days",
    text: "A morning, daytime and evening checklist that builds week by week.",
  },
];

const FEATURES = [
  {
    title: "Daily checklist",
    text: "Skin, hair, body, grooming and style tasks, sized to the minutes you have.",
  },
  {
    title: "Progress photos",
    text: "Slide between day 1 and today. Photos never leave your phone.",
  },
  {
    title: "Shopping list",
    text: "Exactly what to buy for your plan, with prices for your budget.",
  },
  {
    title: "AI coach",
    text: "Ask Max anything, or send a photo for feedback. It knows your plan.",
  },
];

export default function Home() {
  const state = useAppState();
  const hasPlan = Boolean(state);

  return (
    <div>
      <section className="relative pb-20 pt-12 sm:pt-20">
        <div aria-hidden className="blueprint pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2" />
        <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 className="display text-[3.4rem] sm:text-7xl lg:text-[5.75rem]">Your glow‑up, one checklist at a time.</h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              A personal 30-day plan for skin, hair, body, grooming and style, built around your goals, your budget and
              the time you actually have.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href={hasPlan ? "/plan" : "/onboarding"}
                className="bg-primary px-7 py-4 text-lg font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px"
              >
                {hasPlan ? "Open today's checklist" : "Build my plan"}
              </Link>
              <a
                href="#how"
                className="border border-line bg-surface px-7 py-4 text-lg font-semibold text-ink transition-colors hover:border-ink active:translate-y-px"
              >
                How it works
              </a>
            </div>
            <p className="mt-4 text-sm text-muted">Free. No account. Takes 2 minutes.</p>
          </div>

          <figure className="border border-line bg-surface shadow-[0_24px_60px_-24px_rgb(16_52_166/0.35)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5 text-sm">
              <span className="font-semibold">
                Day {PREVIEW_DAY} <span className="text-muted">of 30</span>
              </span>
              <span className="text-muted">{PREVIEW_COMPLETE} days complete</span>
            </div>
            <div className="h-1 bg-line">
              <div className="h-full bg-primary" style={{ width: `${(PREVIEW_DAY / 30) * 100}%` }} />
            </div>
            <div className="p-5">
              <DayGrid fill={PREVIEW_FILL} today={PREVIEW_DAY} />
            </div>
            <figcaption className="flex items-center gap-4 border-t border-line px-5 py-3.5 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 bg-primary" /> Complete
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 bg-stone" /> In progress
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 bg-scarlet" /> Today
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-label="What you get" className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="bg-bg p-6 sm:p-7">
            <h2 className="text-lg font-bold">{f.title}</h2>
            <p className="mt-2 leading-relaxed text-muted">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-24 scroll-mt-24" id="how" aria-labelledby="how-heading">
        <h2 id="how-heading" className="display text-5xl sm:text-6xl">
          How it works
        </h2>
        <ol className="mt-10 grid gap-10 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-ink pt-5">
              <span className="display text-6xl text-scarlet">{i + 1}</span>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="mt-24 border-l-8 border-scarlet bg-primary px-6 py-12 text-primary-ink sm:px-12 sm:py-16"
        aria-labelledby="safe"
      >
        <h2 id="safe" className="display max-w-3xl text-5xl sm:text-6xl">
          Real changes only. Nothing that hurts you.
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed opacity-90">
          No bone smashing, no jaw myths, no steroids, no crash diets. Every task in your plan is safe, backed by
          evidence and suited to your age. When something needs a professional, your plan tells you to see one.
        </p>
        <Link
          href={hasPlan ? "/plan" : "/onboarding"}
          className="mt-8 inline-block bg-ink px-7 py-4 text-lg font-bold text-bg transition hover:opacity-90 active:translate-y-px"
        >
          {hasPlan ? "Open today's checklist" : "Build my plan"}
        </Link>
      </section>
    </div>
  );
}
