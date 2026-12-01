"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Checklist } from "@/components/Checklist";
import { DayGrid } from "@/components/DayGrid";
import { NeedsPlan } from "@/components/NeedsPlan";
import { RemindersCard } from "@/components/RemindersCard";
import { dayNumber, focusAreas, milestones, tasksForDay, tipForDay, weekOf } from "@/lib/plan";
import { currentStreak, daysComplete } from "@/lib/progress";
import { restartPlan, toggleTask, useAppState } from "@/lib/store";
import { PLAN_LENGTH } from "@/lib/types";

export default function PlanPage() {
  const state = useAppState();

  if (state === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (state === null)
    return <NeedsPlan title="No plan yet" text="Answer six quick questions and your 30-day checklist will be ready." />;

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
  const streak = currentStreak(fill, currentDay);
  const completeDays = daysComplete(fill);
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
    <div className="pt-8 sm:pt-12">
      {finished && (
        <div className="mb-10 border-l-8 border-scarlet bg-primary px-6 py-8 text-primary-ink sm:px-10">
          <h2 className="display text-4xl sm:text-5xl">30 days done.</h2>
          <p className="mt-3 max-w-xl opacity-80">
            Compare your before and after photos. Keep the habits that worked, then start another 30 days to build on
            them.
          </p>
          <button
            type="button"
            onClick={restartPlan}
            className="mt-6 bg-surface px-6 py-3 font-bold text-primary hover:bg-primary-soft"
          >
            Start another 30 days
          </button>
        </div>
      )}

      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="min-w-0">
          <header className="mb-10">
            <p className="text-sm font-semibold text-muted">
              {dayLabel}, week {weekOf(selected)} of 4
            </p>
            <h1 className="display mt-2 text-7xl sm:text-8xl">
              Day {selected}
              <span className="text-stone"> / {PLAN_LENGTH}</span>
            </h1>
            <div className="mt-6 flex items-baseline justify-between gap-4">
              <p className="text-lg" aria-live="polite">
                {status}
              </p>
              <p className="shrink-0 text-sm tabular-nums text-muted">
                {doneToday.length}/{tasks.length} done
              </p>
            </div>
            <div
              className="mt-3 h-1.5 bg-line"
              role="progressbar"
              aria-label={`Day ${selected} progress`}
              aria-valuemin={0}
              aria-valuemax={tasks.length}
              aria-valuenow={doneToday.length}
            >
              <div
                className="h-full bg-primary transition-[width] duration-500"
                style={{ width: `${tasks.length ? (doneToday.length / tasks.length) * 100 : 0}%` }}
              />
            </div>
            <dl className="mt-6 grid grid-cols-3 divide-x divide-line border border-line bg-surface">
              {[
                { label: "Day streak", value: streak, accent: streak > 0 },
                { label: "Days complete", value: `${completeDays}/${PLAN_LENGTH}`, accent: false },
                { label: "Week", value: `${weekOf(currentDay)}/4`, accent: false },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-3">
                  <dt className="text-xs font-semibold text-muted">{stat.label}</dt>
                  <dd className={`display mt-1 text-3xl tabular-nums ${stat.accent ? "text-scarlet" : ""}`}>{stat.value}</dd>
                </div>
              ))}
            </dl>
          </header>

          <div className="mb-10 lg:hidden">
            <DayGrid fill={fill} today={today} selected={selected} onSelect={setSelected} />
          </div>

          <Checklist tasks={tasks} done={doneToday} locked={locked} onToggle={(id) => toggleTask(selected, id)} />

          <aside className="mt-10 border-l-4 border-scarlet bg-surface px-5 py-5" aria-label="Tip of the day">
            <h2 className="text-sm font-bold text-muted">Tip for day {selected}</h2>
            <p className="mt-2 text-lg leading-relaxed">{tip.text}</p>
            <Link href="/coach" className="mt-3 inline-block font-semibold text-primary underline-offset-4 hover:underline">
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
                  <span className="display text-3xl text-primary">{i + 1}</span>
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
                    className={`absolute -left-[27px] top-1.5 size-3 border-2 border-bg ${
                      weekOf(currentDay) >= m.week ? "bg-primary" : "bg-line"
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

          {!finished && <RemindersCard daysLeft={PLAN_LENGTH - currentDay + 1} planId={startDate} />}
        </div>
      </div>
    </div>
  );
}
