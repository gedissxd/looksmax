"use client";

import { createLocalStore } from "./localStore";
import { toDateKey } from "./plan";
import type { Profile } from "./types";

export interface AppState {
  version: 1;
  profile: Profile;
  /** YYYY-MM-DD of day 1, in the user's local time. */
  startDate: string;
  /** Completed task ids, keyed by plan day. */
  done: Record<number, string[]>;
  /** Shopping-list item ids the user already has. */
  owned?: string[];
}

const isAppState = (v: unknown): v is AppState =>
  !!v && typeof v === "object" && (v as AppState).version === 1 && !!(v as AppState).profile;

const store = createLocalStore<AppState>("looksmax:v1", isAppState);

export const useAppState = store.useValue;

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
