"use client";

import { useSyncExternalStore } from "react";

/**
 * A tiny localStorage-backed store for one JSON value, readable with a React hook.
 * Falls back to memory when storage is unavailable (private mode, blocked cookies).
 */
export function createLocalStore<T>(key: string, isValid: (value: unknown) => value is T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cached: T | null = null;
  let memoryOnly = false;

  function readRaw(): string | null {
    if (memoryOnly) return cachedRaw ?? null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return cachedRaw ?? null;
    }
  }

  function get(): T | null {
    const raw = readRaw();
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        cached = isValid(parsed) ? parsed : null;
      } catch {
        cached = null;
      }
    }
    return cached;
  }

  function set(value: T | null) {
    const raw = value === null ? null : JSON.stringify(value);
    try {
      if (raw === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, raw);
    } catch {
      memoryOnly = true;
      cachedRaw = raw;
      cached = value;
    }
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => e.key === key && listener();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  /** `undefined` during server rendering, `null` when nothing is saved. */
  function useValue(): T | null | undefined {
    return useSyncExternalStore<T | null | undefined>(subscribe, get, () => undefined);
  }

  return { get, set, useValue };
}
