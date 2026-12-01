"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckInCard } from "@/components/CheckInCard";
import { askAboutHref, Checklist } from "@/components/Checklist";
import { DayGrid } from "@/components/DayGrid";
import { NeedsPlan } from "@/components/NeedsPlan";
import { RemindersCard } from "@/components/RemindersCard";
import { dayNumber, focusAreas, milestones, tasksForDay, tipForDay, weekOf } from "@/lib/plan";
import { dateForDay } from "@/lib/checkins";
import { applyCustomizations } from "@/lib/customize";
import { currentStreak, daysComplete } from "@/lib/progress";
import { restartPlan, toggleTask, useAppState } from "@/lib/store";
import { PLAN_LENGTH, type Slot } from "@/lib/types";

const SLOT_NAME: Record<Slot, string> = { am: "morning", anytime: "during the day", pm: "evening" };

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

  const customizations = state.customizations;
  const allTasks = useMemo(
    () => Array.from({ length: PLAN_LENGTH }, (_, i) => applyCustomizations(tasksForDay(profile, i + 1), customizations)),
    [profile, customizations],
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
  const ordered = (["am", "anytime", "pm"] as const).flatMap((slot) => tasks.filter((t) => t.slot === slot));
  const next = ordered.find((t) => !doneToday.includes(t.id));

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
            className="mt-6 bg-ink px-6 py-3 font-bold text-bg transition hover:opacity-90 active:translate-y-px"
          >
            Start another 30 days
          </button>
        </div>
      )}

      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="min-w-0">
          <header className="relative mb-6 overflow-hidden border border-line bg-surface/70 backdrop-blur-xl">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 size-72 bg-[radial-gradient(circle,rgb(47_90_232/0.45),transparent_65%)]"
            />
            <div className="relative p-6 sm:p-8">
              <p className="text-sm font-semibold text-muted">
                {dayLabel}, week {weekOf(selected)} of 4
              </p>
              <h1 className="display mt-2 text-6xl sm:text-8xl">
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
                className="mt-3 flex gap-1"
                role="progressbar"
                aria-label={`Day ${selected} progress`}
                aria-valuemin={0}
                aria-valuemax={tasks.length}
                aria-valuenow={doneToday.length}
              >
                {ordered.map((t) => (
                  <span
                    key={t.id}
                    className={`h-2 flex-1 transition-all duration-300 ${
                      doneToday.includes(t.id) ? "bg-primary shadow-glow" : "bg-line"
                    }`}
                  />
                ))}
              </div>
            </div>
            <dl className="relative grid grid-cols-3 divide-x divide-line border-t border-line">
              {[
                { label: "Day streak", value: streak, accent: streak > 0 },
                { label: "Complete", value: `${completeDays}/${PLAN_LENGTH}`, accent: false },
                { label: "Week", value: `${weekOf(currentDay)}/4`, accent: false },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-4 sm:px-8">
                  <dt className="text-xs font-semibold text-muted">{stat.label}</dt>
                  <dd
                    className={`display mt-1 text-3xl tabular-nums ${
                      stat.accent ? "text-scarlet [text-shadow:var(--glow-scarlet)]" : ""
                    }`}
                  >
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </header>

          {!locked &&
            (next ? (
              <section aria-labelledby="next-heading" className="mb-10 border border-line border-l-4 border-l-primary bg-surface-2 p-5 sm:p-6">
                <h2 id="next-heading" className="text-xs font-semibold text-muted">
                  Up next, {SLOT_NAME[next.slot]}
                </h2>
                <p className="mt-2 text-2xl font-bold leading-snug">{next.title}</p>
                {next.detail && <p className="mt-1 max-w-xl leading-relaxed text-muted">{next.detail}</p>}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTask(selected, next.id)}
                    className="bg-primary px-6 py-3 font-bold text-primary-ink shadow-glow transition hover:brightness-110 hover:shadow-glow active:translate-y-px"
                  >
                    Done
                  </button>
                  <Link
                    href={askAboutHref(next)}
                    className="border border-line px-5 py-3 font-semibold transition-colors hover:border-ink active:translate-y-px"
                  >
                    Ask Max how
                  </Link>
                </div>
              </section>
            ) : (
              <section className="mb-10 border border-line border-l-4 border-l-scarlet bg-surface-2 p-5 sm:p-6">
                <p className="text-2xl font-bold">All done for day {selected}.</p>
                <p className="mt-1 text-muted">
                  {selected === today ? "See you tomorrow. Consistency is the whole trick." : "Nice catch-up."}
                </p>
              </section>
            ))}

          <div className="mb-10 lg:hidden">
            <DayGrid fill={fill} today={today} selected={selected} onSelect={setSelected} />
          </div>

          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">Checklist</h2>
            <Link
              href="/routine"
              className="border border-line px-4 py-2 text-sm font-semibold transition-colors hover:border-ink active:translate-y-px"
            >
              Customize routine
            </Link>
          </div>
          <Checklist tasks={tasks} done={doneToday} locked={locked} onToggle={(id) => toggleTask(selected, id)} />

          {!locked && (
            <div className="mt-10">
              <CheckInCard
                date={dateForDay(startDate, selected)}
                entry={state.checkins?.[dateForDay(startDate, selected)]}
                label={selected === today ? "Today's check-in" : `Day ${selected} check-in`}
              />
            </div>
          )}

          <aside className="mt-10 border-l-4 border-scarlet bg-surface px-5 py-5" aria-label="Tip of the day">
            <h2 className="text-sm font-bold text-muted">Tip for day {selected}</h2>
            <p className="mt-2 text-lg leading-relaxed">{tip.text}</p>
            <Link href="/coach" className="mt-3 inline-block font-semibold text-link underline-offset-4 hover:underline">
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
                  <span className="display text-3xl text-link">{i + 1}</span>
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
