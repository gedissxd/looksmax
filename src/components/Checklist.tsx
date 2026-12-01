"use client";

import Link from "next/link";
import { GUIDE_FOR_TASK, guideBySlug } from "@/lib/guides";
import type { AreaId, Slot, Task } from "@/lib/types";

/** A coach question about one task, prefilled on the Coach page. */
export const askAboutHref = (task: Task) =>
  `/coach?q=${encodeURIComponent(`How do I do this well: "${task.title}"? Any tips for me?`)}`;

const PHOTO_TASKS = new Set(["progress-before", "progress-after"]);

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
  custom: "Mine",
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
            <ul className="divide-y divide-line overflow-hidden border border-line bg-surface/80 backdrop-blur">
              {items.map((task) => {
                const checked = done.includes(task.id);
                return (
                  <li key={task.id} className="flex transition-colors hover:bg-primary-soft/40">
                    <label
                      className={`flex min-w-0 flex-1 gap-4 py-4 pl-5 pr-2 ${locked ? "cursor-default" : "cursor-pointer"}`}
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
                          checked ? "border-primary bg-primary text-primary-ink shadow-glow" : locked ? "border-dashed border-line" : "border-muted"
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
                    </label>
                    {GUIDE_FOR_TASK[task.id] && (
                      <Link
                        href={`/guides/${GUIDE_FOR_TASK[task.id]}`}
                        className="self-end pb-4 pr-1 text-sm font-semibold text-link underline-offset-4 hover:underline"
                        title={guideBySlug(GUIDE_FOR_TASK[task.id])?.title}
                      >
                        Guide
                      </Link>
                    )}
                    <div className="flex shrink-0 flex-col items-end justify-between gap-2 py-4 pr-5">
                      <span className="text-xs font-semibold text-muted">{AREA_LABEL[task.area]}</span>
                      {PHOTO_TASKS.has(task.id) ? (
                        <Link href="/progress" className="text-sm font-semibold text-link underline-offset-4 hover:underline">
                          Take photos
                        </Link>
                      ) : (
                        <Link
                          href={askAboutHref(task)}
                          aria-label={`Ask Max about: ${task.title}`}
                          title="Ask Max about this"
                          className="flex size-8 items-center justify-center text-muted transition-colors hover:bg-primary hover:text-primary-ink"
                        >
                          <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                            <path d="M4 5h16v11H9l-5 4z" strokeLinejoin="round" />
                            <path d="M9.5 9.2a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1v.3M12 14.6v.1" strokeLinecap="round" />
                          </svg>
                        </Link>
                      )}
                    </div>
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
