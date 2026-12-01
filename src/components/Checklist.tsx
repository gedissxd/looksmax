"use client";

import type { AreaId, Slot, Task } from "@/lib/types";

const SLOTS: { slot: Slot; title: string }[] = [
  { slot: "am", title: "Morning" },
  { slot: "anytime", title: "During the day" },
  { slot: "pm", title: "Evening" },
];

const AREA_LABEL: Record<AreaId, string> = {
  skin: "Skin",
  sleep: "Sleep",
  body: "Body",
  nutrition: "Food",
  hair: "Hair",
  grooming: "Grooming",
  style: "Style",
  posture: "Posture",
  confidence: "Confidence",
  teeth: "Teeth",
  progress: "Progress",
};

interface ChecklistProps {
  tasks: Task[];
  done: string[];
  locked?: boolean;
  onToggle: (taskId: string) => void;
}

export function Checklist({ tasks, done, locked = false, onToggle }: ChecklistProps) {
  return (
    <div className="space-y-8">
      {SLOTS.map(({ slot, title }) => {
        const items = tasks.filter((t) => t.slot === slot);
        if (!items.length) return null;
        const finished = items.filter((t) => done.includes(t.id)).length;
        return (
          <section key={slot} aria-labelledby={`slot-${slot}`}>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h3 id={`slot-${slot}`} className="text-lg font-bold">
                {title}
              </h3>
              <span className="text-sm tabular-nums text-muted">
                {finished}/{items.length}
              </span>
            </div>
            <ul className="divide-y divide-line overflow-hidden border border-line bg-surface">
              {items.map((task) => {
                const checked = done.includes(task.id);
                return (
                  <li key={task.id}>
                    <label
                      className={`flex gap-4 px-5 py-4 transition-colors ${locked ? "cursor-default" : "cursor-pointer hover:bg-primary-soft/40"}`}
                    >
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={checked}
                        disabled={locked}
                        onChange={() => onToggle(task.id)}
                      />
                      <span
                        aria-hidden
                        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                          checked ? "border-primary bg-primary text-primary-ink" : locked ? "border-dashed border-line" : "border-muted"
                        }`}
                      >
                        {checked && (
                          <svg viewBox="0 0 16 16" className="tick-in size-3.5" fill="none" stroke="currentColor" strokeWidth={2.5}>
                            <path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block font-semibold ${checked ? "text-muted line-through decoration-2" : ""}`}>
                          {task.title}
                        </span>
                        {task.detail && <span className="mt-1 block text-sm leading-relaxed text-muted">{task.detail}</span>}
                      </span>
                      <span className="shrink-0 pt-0.5 text-xs font-semibold text-muted">{AREA_LABEL[task.area]}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
