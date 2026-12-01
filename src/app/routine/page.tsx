"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { NeedsPlan } from "@/components/NeedsPlan";
import { frequencyLabel, MAX_CUSTOM_TASKS, MAX_CUSTOM_TITLE, routineOverview, type RoutineEntry } from "@/lib/customize";
import {
  addCustomTask,
  moveTask,
  removeCustomTask,
  resetCustomizations,
  setTaskHidden,
  updateCustomTask,
  useAppState,
} from "@/lib/store";
import type { Slot } from "@/lib/types";

const SLOT_OPTIONS: { value: Slot; label: string }[] = [
  { value: "am", label: "Morning" },
  { value: "anytime", label: "During the day" },
  { value: "pm", label: "Evening" },
];

/** Tasks that are important for safety or results; hiding them shows a gentle warning. */
const KEY_TASKS: Record<string, string> = {
  "skin-spf": "Sunscreen protects your skin while you use actives. Skipping it can undo your progress.",
  "sleep-hours": "Sleep drives skin, energy and training results.",
};

function SlotSelect({ value, onChange, label }: { value: Slot; onChange: (s: Slot) => void; label: string }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as Slot)}
      aria-label={label}
      className="border border-line bg-surface-2 px-2 py-1.5 text-sm"
    >
      {SLOT_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export default function RoutinePage() {
  const state = useAppState();
  const [title, setTitle] = useState("");
  const [slot, setSlot] = useState<Slot>("am");
  const [error, setError] = useState<string | null>(null);
  const entries = useMemo(
    () => (state ? routineOverview(state.profile, state.customizations) : []),
    [state],
  );

  if (state === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (state === null) return <NeedsPlan title="Customize routine" text="Build your plan first, then make it yours here." />;

  const custom = state.customizations?.custom ?? [];
  const active = entries.filter((e) => !e.hidden);
  const hidden = entries.filter((e) => e.hidden);
  const changed = hidden.length > 0 || custom.length > 0 || Object.keys(state.customizations?.moved ?? {}).length > 0;

  return (
    <div className="mx-auto max-w-3xl pt-8 sm:pt-12">
      <Link href="/plan" className="text-sm font-semibold text-link underline-offset-4 hover:underline">
        Back to today
      </Link>
      <h1 className="display mt-3 text-6xl sm:text-7xl">Customize routine</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Add your own daily tasks, hide ones that don&apos;t apply, and move things to the time of day that suits you.
        Changes apply to every day of your plan.
      </p>

      <section className="mt-10 border border-line bg-surface p-5 sm:p-6" aria-labelledby="add-heading">
        <h2 id="add-heading" className="text-xl font-bold">
          Your own tasks
        </h2>
        <p className="mt-1 text-sm text-muted">These repeat every day, like vitamins, a retainer or a stretch.</p>
        {custom.length > 0 && (
          <ul className="mt-4 divide-y divide-line border border-line">
            {custom.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1 font-semibold">{t.title}</span>
                <SlotSelect
                  value={t.slot}
                  onChange={(s) => updateCustomTask(t.id, { slot: s })}
                  label={`When to do ${t.title}`}
                />
                <button
                  type="button"
                  onClick={() => removeCustomTask(t.id)}
                  className="text-sm font-semibold text-muted transition-colors hover:text-danger"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="mt-4 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return setError("Type a task first.");
            if (!addCustomTask(title, slot)) return setError(`You can add up to ${MAX_CUSTOM_TASKS} tasks.`);
            setTitle("");
            setError(null);
          }}
        >
          <label htmlFor="new-task" className="sr-only">
            New task
          </label>
          <input
            id="new-task"
            value={title}
            maxLength={MAX_CUSTOM_TITLE}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Take vitamin D"
            className="min-w-0 flex-1 border border-line bg-surface-2 px-3 py-2.5 focus:border-primary focus:outline-none"
          />
          <SlotSelect value={slot} onChange={setSlot} label="When to do the new task" />
          <button
            type="submit"
            className="bg-primary px-5 py-2.5 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px"
          >
            Add task
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-2 text-sm font-semibold text-danger">
            {error}
          </p>
        )}
      </section>

      <section className="mt-10" aria-labelledby="plan-tasks-heading">
        <h2 id="plan-tasks-heading" className="text-xl font-bold">
          Plan tasks
        </h2>
        <ul className="mt-4 divide-y divide-line border border-line bg-surface">
          {active.map((e) => (
            <EntryRow key={e.task.id} entry={e} />
          ))}
        </ul>
      </section>

      {hidden.length > 0 && (
        <section className="mt-10" aria-labelledby="hidden-heading">
          <h2 id="hidden-heading" className="text-xl font-bold">
            Hidden
          </h2>
          <ul className="mt-4 divide-y divide-line border border-dashed border-line">
            {hidden.map((e) => (
              <li key={e.task.id} className="flex items-center gap-3 px-4 py-3 text-muted">
                <span className="min-w-0 flex-1">{e.task.title}</span>
                <button
                  type="button"
                  onClick={() => setTaskHidden(e.task.id, false)}
                  className="text-sm font-semibold text-link underline-offset-4 hover:underline"
                >
                  Show again
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {changed && (
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Undo all your changes and go back to the original plan? Your own tasks will be removed."))
              resetCustomizations();
          }}
          className="mt-10 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          Reset to the original plan
        </button>
      )}
    </div>
  );
}

function EntryRow({ entry }: { entry: RoutineEntry }) {
  const { task, days, slot } = entry;
  const [warn, setWarn] = useState(false);
  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{task.title}</p>
          <p className="text-xs text-muted">{frequencyLabel(days)}</p>
        </div>
        <SlotSelect value={slot} onChange={(s) => moveTask(task.id, s, task.slot)} label={`When to do ${task.title}`} />
        <button
          type="button"
          onClick={() => {
            if (KEY_TASKS[task.id] && !warn) return setWarn(true);
            setTaskHidden(task.id, true);
          }}
          className="text-sm font-semibold text-muted transition-colors hover:text-ink"
        >
          {warn ? "Hide anyway" : "Hide"}
        </button>
      </div>
      {warn && <p className="mt-2 border-l-2 border-scarlet pl-3 text-sm text-muted">{KEY_TASKS[task.id]}</p>}
    </li>
  );
}
