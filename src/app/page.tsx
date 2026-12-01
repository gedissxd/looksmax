"use client";

import Link from "next/link";
import { DayGrid } from "@/components/DayGrid";
import { useAppState } from "@/lib/store";

// A believable two-and-a-half weeks of progress for the preview grid.
const PREVIEW_FILL = [
  1, 1, 0.8, 1, 1, 0.6, 1, 1, 1, 0.9, 1, 0.7, 1, 1, 1, 1, 0.4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];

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

export default function Home() {
  const state = useAppState();
  const hasPlan = Boolean(state);

  return (
    <div className="pt-6 sm:pt-12">
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="display text-6xl sm:text-7xl lg:text-8xl">Your glow-up, one checklist at a time.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            A personal 30-day plan for skin, hair, body, grooming and style, built around your goals, your budget and
            the time you actually have.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={hasPlan ? "/plan" : "/onboarding"}
              className="bg-primary px-8 py-4 text-lg font-bold text-primary-ink hover:brightness-110"
            >
              {hasPlan ? "Open today's checklist" : "Build my plan"}
            </Link>
            <span className="text-sm text-muted">Free. No account. Takes 2 minutes.</span>
          </div>
        </div>

        <figure className="border border-line bg-surface p-4 sm:p-6">
          <DayGrid fill={PREVIEW_FILL} today={17} />
          <figcaption className="mt-4 text-sm text-muted">
            Each day fills up as you tick off its routine. This is day 17 of someone&apos;s plan.
          </figcaption>
        </figure>
      </section>

      <section className="mt-24" aria-labelledby="how">
        <h2 id="how" className="display text-4xl sm:text-5xl">
          How it works
        </h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-ink pt-4">
              <span className="display text-5xl text-scarlet">{i + 1}</span>
              <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-24 border-l-8 border-scarlet bg-primary px-6 py-10 text-primary-ink sm:px-10 sm:py-14" aria-labelledby="safe">
        <h2 id="safe" className="display max-w-3xl text-4xl sm:text-5xl">
          Real changes only. Nothing that hurts you.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed opacity-90">
          No bone smashing, no jaw myths, no steroids, no crash diets. Every task in your plan is safe, backed by
          evidence and suited to your age. When something needs a professional, your plan tells you to see one.
        </p>
      </section>
    </div>
  );
}
