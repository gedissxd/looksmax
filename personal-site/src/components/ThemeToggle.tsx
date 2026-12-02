"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "./Icons";

type Theme = "light" | "dark";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = (): Theme | null =>
  (document.documentElement.dataset.theme as Theme | undefined) ?? null;

export function ThemeToggle() {
  // null on the server; the real theme is read after hydration.
  const theme = useSyncExternalStore(subscribe, getTheme, () => null);
  const next: Theme = theme === "light" ? "dark" : "light";

  function toggle() {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked (private mode); the toggle still works for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme ? `Switch to ${next} theme` : "Toggle theme"}
      title={theme ? `Switch to ${next} theme` : "Toggle theme"}
      className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-fg"
    >
      {theme === "light" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
