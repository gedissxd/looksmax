"use client";

import { useSyncExternalStore } from "react";
import { toDateKey } from "./plan";
import type { Profile } from "./types";

export interface AppState {
  version: 1;
  profile: Profile;
  /** YYYY-MM-DD of day 1, in the user's local time. */
  startDate: string;
  /** Completed task ids, keyed by plan day. */
  done: Record<number, string[]>;
}

const KEY = "looksmax:v1";
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedState: AppState | null = null;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function getSnapshot(): AppState | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = raw ? (JSON.parse(raw) as AppState) : null;
      cachedState = parsed?.version === 1 && parsed.profile ? parsed : null;
    } catch {
      cachedState = null;
    }
  }
  return cachedState;
}

function write(state: AppState | null) {
  try {
    if (state) window.localStorage.setItem(KEY, JSON.stringify(state));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage is unavailable (private mode, blocked). Keep the state in memory for this visit.
    cachedRaw = state ? JSON.stringify(state) : null;
    cachedState = state;
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** `undefined` while rendering on the server, `null` when there is no saved plan. */
export function useAppState(): AppState | null | undefined {
  return useSyncExternalStore<AppState | null | undefined>(subscribe, getSnapshot, () => undefined);
}

export function startPlan(profile: Profile) {
  write({ version: 1, profile, startDate: toDateKey(), done: {} });
}

export function updateProfile(profile: Profile) {
  const current = getSnapshot();
  if (!current) return startPlan(profile);
  write({ ...current, profile });
}

export function restartPlan() {
  const current = getSnapshot();
  if (current) write({ ...current, startDate: toDateKey(), done: {} });
}

export function deleteAllData() {
  write(null);
}

export function toggleTask(day: number, taskId: string) {
  const current = getSnapshot();
  if (!current) return;
  const list = current.done[day] ?? [];
  const next = list.includes(taskId) ? list.filter((id) => id !== taskId) : [...list, taskId];
  write({ ...current, done: { ...current.done, [day]: next } });
}
