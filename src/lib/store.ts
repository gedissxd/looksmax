"use client";

import type { CheckIn, Metric } from "./checkins";
import { type Customizations, MAX_CUSTOM_TASKS, MAX_CUSTOM_TITLE } from "./customize";
import { createLocalStore } from "./localStore";
import { toDateKey } from "./plan";
import type { Profile, Slot } from "./types";

export interface AppState {
  version: 1;
  profile: Profile;
  /** YYYY-MM-DD of day 1, in the user's local time. */
  startDate: string;
  /** Completed task ids, keyed by plan day. */
  done: Record<number, string[]>;
  /** Shopping-list item ids the user already has. */
  owned?: string[];
  /** Hidden, moved and added tasks. */
  customizations?: Customizations;
  /** Daily 1–5 self-ratings, keyed by YYYY-MM-DD. */
  checkins?: Record<string, CheckIn>;
}

export const isAppState = (v: unknown): v is AppState =>
  !!v && typeof v === "object" && (v as AppState).version === 1 && !!(v as AppState).profile;

const store = createLocalStore<AppState>("looksmax:v1", isAppState);

export const useAppState = store.useValue;
export const getAppState = () => store.get();

export function startPlan(profile: Profile) {
  store.set({ version: 1, profile, startDate: toDateKey(), done: {} });
}

export function updateProfile(profile: Profile) {
  const current = store.get();
  if (!current) return startPlan(profile);
  store.set({ ...current, profile });
}

export function restartPlan() {
  const current = store.get();
  if (current) store.set({ ...current, startDate: toDateKey(), done: {} });
}

export function deleteAllData() {
  store.set(null);
}

export function toggleTask(day: number, taskId: string) {
  const current = store.get();
  if (!current) return;
  const list = current.done[day] ?? [];
  const next = list.includes(taskId) ? list.filter((id) => id !== taskId) : [...list, taskId];
  store.set({ ...current, done: { ...current.done, [day]: next } });
}

export function toggleOwned(itemId: string) {
  const current = store.get();
  if (!current) return;
  const owned = current.owned ?? [];
  store.set({ ...current, owned: owned.includes(itemId) ? owned.filter((id) => id !== itemId) : [...owned, itemId] });
}

/** Replaces everything (used when restoring a backup). */
export function replaceAppState(state: AppState | null) {
  store.set(state);
}

function updateCustomizations(fn: (c: Customizations) => Customizations) {
  const current = store.get();
  if (!current) return;
  store.set({ ...current, customizations: fn(current.customizations ?? {}) });
}

export function setTaskHidden(taskId: string, hidden: boolean) {
  updateCustomizations((c) => {
    const list = (c.hidden ?? []).filter((id) => id !== taskId);
    return { ...c, hidden: hidden ? [...list, taskId] : list };
  });
}

/** Moves a plan task to another part of the day; pass its default slot to undo. */
export function moveTask(taskId: string, slot: Slot, defaultSlot: Slot) {
  updateCustomizations((c) => {
    const moved = { ...(c.moved ?? {}) };
    if (slot === defaultSlot) delete moved[taskId];
    else moved[taskId] = slot;
    return { ...c, moved };
  });
}

export function addCustomTask(title: string, slot: Slot): boolean {
  const clean = title.trim().replace(/\s+/g, " ").slice(0, MAX_CUSTOM_TITLE);
  const current = store.get();
  if (!clean || !current || (current.customizations?.custom?.length ?? 0) >= MAX_CUSTOM_TASKS) return false;
  updateCustomizations((c) => ({
    ...c,
    custom: [...(c.custom ?? []), { id: `custom-${Date.now().toString(36)}`, title: clean, slot }],
  }));
  return true;
}

export function updateCustomTask(id: string, changes: { title?: string; slot?: Slot }) {
  updateCustomizations((c) => ({
    ...c,
    custom: (c.custom ?? []).map((t) =>
      t.id === id
        ? {
            ...t,
            ...(changes.slot ? { slot: changes.slot } : {}),
            ...(changes.title?.trim() ? { title: changes.title.trim().slice(0, MAX_CUSTOM_TITLE) } : {}),
          }
        : t,
    ),
  }));
}

export function removeCustomTask(id: string) {
  updateCustomizations((c) => ({ ...c, custom: (c.custom ?? []).filter((t) => t.id !== id) }));
}

export function resetCustomizations() {
  const current = store.get();
  if (current) store.set({ ...current, customizations: {} });
}

export function setCheckin(date: string, metric: Metric, value: number) {
  const current = store.get();
  if (!current) return;
  const day = { ...(current.checkins?.[date] ?? {}), [metric]: value };
  store.set({ ...current, checkins: { ...(current.checkins ?? {}), [date]: day } });
}
