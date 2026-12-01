"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Checklist } from "@/components/Checklist";
import { DayGrid } from "@/components/DayGrid";
import { dayNumber, focusAreas, milestones, tasksForDay, tipForDay, weekOf } from "@/lib/plan";
import { restartPlan, toggleTask, useAppState } from "@/lib/store";
import { PLAN_LENGTH } from "@/lib/types";

export default function PlanPage() {
  const state = useAppState();

  if (state === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (state === null) {
    return (
      <div className="mx-auto max-w-xl pt-16 text-center">
        <h1 className="display text-5xl">No plan yet</h1>
        <p className="mt-4 text-lg text-muted">Answer six quick questions and your 30-day checklist will be ready.</p>
        <Link
          href="/onboarding"
          className="mt-8 inline-block rounded-full bg-cobalt px-8 py-4 text-lg font-bold text-cobalt-ink hover:brightness-110"
        >
          Build my plan
        </Link>
      </div>
    );
  }

  return <PlanView key={state.startDate} />;
}

function PlanView() {
  const state = useAppState()!;
  const { profile, startDate, done } = state;
  const today = dayNumber(startDate);
  const currentDay = Math.min(today, PLAN_LENGTH);
  const finished = today > PLAN_LENGTH;
  const [selected, setSelected] = useState(currentDay);

  const allTasks = useMemo(
    () => Array.from({ length: PLAN_LENGTH }, (_, i) => tasksForDay(profile, i + 1)),
    [profile],
  );
  const fill = allTasks.map((tasks, i) => {
    const ids = new Set(tasks.map((t) => t.id));
    const count = (done[i + 1] ?? []).filter((id) => ids.has(id)).length;
    return tasks.length ? count / tasks.length : 0;
  });
  const areas = useMemo(() => focusAreas(profile), [profile]);
  const plan = useMemo(() => milestones(profile), [profile]);

  const tasks = allTasks[selected - 1];
  const doneToday = (done[selected] ?? []).filter((id) => tasks.some((t) => t.id === id));
  const locked = selected > today;
  const tip = tipForDay(profile, selected);
  const left = tasks.length - doneToday.length;

  const dayLabel = selected === today ? "Today" : selected > today ? "Coming up" : "Looking back";
  const status = locked
    ? `Unlocks in ${selected - today} ${selected - today === 1 ? "day" : "days"}.`
    : left === 0
      ? "Every task done. That's how results happen."
      : `${left} ${left === 1 ? "task" : "tasks"} left.`;

  return (
    <div className="pt-4 sm:pt-8">
      {finished && (
        <div className="mb-10 rounded-3xl bg-ink px-6 py-8 text-bg sm:px-10">
          <h2 className="display text-4xl sm:text-5xl">30 days done.</h2>
          <p className="mt-3 max-w-xl opacity-80">
            Compare your before and after photos. Keep the habits that worked, then start another 30 days to build on
            them.
          </p>
          <button
            type="button"
            onClick={restartPlan}
            className="mt-6 rounded-full bg-glow px-6 py-3 font-bold text-ink hover:brightness-105"
          >
            Start another 30 days
          </button>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        <div className="min-w-0">
          <header className="mb-8">
            <p className="font-semibold text-muted">
              {dayLabel}, week {weekOf(selected)} of 4
            </p>
            <h1 className="display mt-1 text-7xl sm:text-8xl">
              Day {selected}
              <span className="text-muted"> / {PLAN_LENGTH}</span>
            </h1>
            <p className="mt-3 text-lg" aria-live="polite">
              {status}
            </p>
          </header>

          <div className="mb-10 lg:hidden">
            <DayGrid fill={fill} today={today} selected={selected} onSelect={setSelected} />
          </div>

          <Checklist tasks={tasks} done={doneToday} locked={locked} onToggle={(id) => toggleTask(selected, id)} />

          <aside className="mt-10 rounded-2xl border-l-4 border-glow bg-surface px-5 py-5" aria-label="Tip of the day">
            <h2 className="text-sm font-bold text-muted">Tip for day {selected}</h2>
            <p className="mt-2 text-lg leading-relaxed">{tip.text}</p>
            <Link href="/coach" className="mt-3 inline-block font-semibold text-cobalt underline-offset-4 hover:underline">
              Have a question? Ask your coach
            </Link>
          </aside>
        </div>

        <div className="min-w-0 space-y-12">
          <section aria-labelledby="progress-heading" className="hidden lg:block">
            <h2 id="progress-heading" className="mb-4 text-xl font-bold">
              Your 30 days
            </h2>
            <DayGrid fill={fill} today={today} selected={selected} onSelect={setSelected} />
            <p className="mt-3 text-sm text-muted">Pick any day to see or catch up on its checklist.</p>
          </section>

          <section aria-labelledby="focus-heading">
            <h2 id="focus-heading" className="text-xl font-bold">
              Your five biggest wins
            </h2>
            <p className="mt-1 text-sm text-muted">Ranked for you. Your checklist is built from these.</p>
            <ol className="mt-5 space-y-5">
              {areas.map((a, i) => (
                <li key={a.id} className="grid grid-cols-[2rem_1fr] gap-x-2">
                  <span className="display text-3xl text-cobalt">{i + 1}</span>
                  <div>
                    <h3 className="font-bold">{a.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{a.why}</p>
                    <p className="mt-1 text-sm font-semibold">{a.spend}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="expect-heading">
            <h2 id="expect-heading" className="text-xl font-bold">
              What to expect
            </h2>
            <ol className="mt-5 space-y-5 border-l-2 border-line pl-5">
              {plan.map((m) => (
                <li key={m.week} className="relative">
                  <span
                    aria-hidden
                    className={`absolute -left-[27px] top-1.5 size-3 rounded-full border-2 border-bg ${
                      weekOf(currentDay) >= m.week ? "bg-cobalt" : "bg-line"
                    }`}
                  />
                  <h3 className="font-bold">{m.week === 4 ? "By day 30" : `By the end of week ${m.week}`}</h3>
                  <ul className="mt-1 space-y-1 text-sm leading-relaxed text-muted">
                    {m.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
