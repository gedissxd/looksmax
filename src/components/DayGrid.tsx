"use client";

import { PLAN_LENGTH } from "@/lib/types";

interface DayGridProps {
  /** 0–1 completion for each day, index 0 = day 1. */
  fill: number[];
  /** The current day of the plan (1-based). Days after it are upcoming. */
  today: number;
  selected?: number;
  onSelect?: (day: number) => void;
  className?: string;
}

/**
 * The 30-day tracker. Each day is a small vial that fills as that day's checklist
 * gets ticked off: stone blue while in progress, Egyptian blue when complete. Rows are plan weeks.
 */
export function DayGrid({ fill, today, selected, onSelect, className = "" }: DayGridProps) {
  const days = Array.from({ length: PLAN_LENGTH }, (_, i) => i + 1);
  const interactive = Boolean(onSelect);

  return (
    <div className={`grid grid-cols-7 gap-1.5 sm:gap-2 ${className}`} role={interactive ? "group" : undefined} aria-label="30-day progress">
      {days.map((day) => {
        const pct = Math.round((fill[day - 1] ?? 0) * 100);
        const upcoming = day > today;
        const isToday = day === today;
        const isSelected = day === selected;
        const full = pct === 100;

        const inner = (
          <>
            <span
              aria-hidden
              className={`vial absolute inset-x-0 bottom-0 ${full ? "bg-primary" : "bg-stone"}`}
              style={{ height: `${pct}%` }}
            />
            <span
              className={`relative z-10 -m-0.5 px-0.5 text-xs font-bold tabular-nums sm:text-sm ${
                full ? "text-primary-ink" : pct > 0 ? "bg-surface text-ink" : upcoming ? "text-muted" : "text-ink"
              }`}
            >
              {day}
            </span>
            {isToday && (
              <span aria-hidden className="absolute right-1 top-1 z-10 size-1.5 bg-scarlet shadow-glow-scarlet sm:size-2" />
            )}
          </>
        );

        const base = `relative flex aspect-[4/5] items-start justify-start overflow-hidden p-1.5 transition-shadow sm:p-2 ${
          upcoming ? "border border-dashed border-line bg-transparent" : "border border-line bg-surface"
        } ${full ? "border-primary shadow-glow" : ""} ${isSelected ? "ring-2 ring-ink ring-offset-2 ring-offset-bg" : ""}`;

        if (!interactive) {
          return (
            <div key={day} className={base} aria-hidden>
              {inner}
            </div>
          );
        }
        return (
          <button
            key={day}
            type="button"
            onClick={() => onSelect?.(day)}
            aria-pressed={isSelected}
            aria-label={`Day ${day}${isToday ? ", today" : ""}${upcoming ? ", upcoming" : `, ${pct}% done`}`}
            className={`${base} cursor-pointer text-left hover:border-ink`}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}
