"use client";

import { createLocalStore } from "./localStore";
import { THEME_KEY, type ThemeChoice } from "./themeScript";

const isChoice = (v: unknown): v is ThemeChoice => v === "dark" || v === "light" || v === "system";
const store = createLocalStore<ThemeChoice>(THEME_KEY, isChoice);

export const useThemeChoice = (): ThemeChoice | undefined => {
  const v = store.useValue();
  return v === undefined ? undefined : (v ?? "dark");
};

export const getThemeChoice = (): ThemeChoice => store.get() ?? "dark";

function apply(choice: ThemeChoice) {
  const light = choice === "light" || (choice === "system" && matchMedia("(prefers-color-scheme: light)").matches);
  if (light) document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", light ? "#e9eef3" : "#060b20");
}

export function setThemeChoice(choice: ThemeChoice) {
  store.set(choice);
  apply(choice);
}
