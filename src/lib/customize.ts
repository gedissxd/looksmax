import { tasksForDay } from "./plan";
import type { Profile, Slot, Task } from "./types";
import { PLAN_LENGTH } from "./types";

/** A daily task the user added themselves. */
export interface CustomTask {
  id: string;
  title: string;
  slot: Slot;
}

/** The user's changes to their generated plan. */
export interface Customizations {
  /** Plan task ids the user has hidden. */
  hidden?: string[];
  /** Plan task ids moved to a different part of the day. */
  moved?: Record<string, Slot>;
  /** Tasks the user added; they repeat every day. */
  custom?: CustomTask[];
}

export const MAX_CUSTOM_TASKS = 20;
export const MAX_CUSTOM_TITLE = 80;

/** A day's tasks with the user's hides, moves and own tasks applied. */
export function applyCustomizations(tasks: Task[], c: Customizations | undefined): Task[] {
  if (!c) return tasks;
  const hidden = new Set(c.hidden ?? []);
  const out = tasks
    .filter((t) => !hidden.has(t.id))
    .map((t) => (c.moved?.[t.id] && c.moved[t.id] !== t.slot ? { ...t, slot: c.moved[t.id] } : t));
  for (const ct of c.custom ?? []) out.push({ id: ct.id, slot: ct.slot, area: "custom", title: ct.title });
  return out;
}

export interface RoutineEntry {
  task: Task;
  /** How many of the 30 days include this task. */
  days: number;
  hidden: boolean;
  /** Where it currently sits, after any move. */
  slot: Slot;
}

/** Every task in the plan, once each, with how often it appears and the user's changes. */
export function routineOverview(p: Profile, c: Customizations | undefined): RoutineEntry[] {
  const byId = new Map<string, RoutineEntry>();
  for (let day = 1; day <= PLAN_LENGTH; day++) {
    for (const task of tasksForDay(p, day)) {
      const entry = byId.get(task.id);
      if (entry) entry.days++;
      else
        byId.set(task.id, {
          task,
          days: 1,
          hidden: c?.hidden?.includes(task.id) ?? false,
          slot: c?.moved?.[task.id] ?? task.slot,
        });
    }
  }
  return [...byId.values()];
}

export function frequencyLabel(days: number): string {
  if (days >= PLAN_LENGTH) return "Every day";
  if (days === 1) return "Once";
  if (days >= 12) return `${days} of 30 days`;
  return days <= 5 ? `${days} times` : `About ${Math.round(days / 4.3)}× a week`;
}
