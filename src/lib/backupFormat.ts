/** The backup file format and its validation. Pure, so it can be tested outside a browser. */
import { parseProfile, type ChatMessage } from "./chat";
import { isRating, type Metric } from "./checkins";
import type { AppState } from "./store";
import type { ThemeChoice } from "./themeScript";
import type { Slot } from "./types";

export interface BackupPhoto {
  id: string;
  day: number;
  date: string;
  pose: "front" | "side";
  createdAt: number;
  type: "image/jpeg" | "image/png" | "image/webp";
  /** Base64 image data. */
  data: string;
}

export interface BackupFile {
  app: "looksmax";
  version: 1;
  exportedAt: string;
  state: AppState | null;
  chat: ChatMessage[];
  theme: ThemeChoice;
  photos: BackupPhoto[];
}

export const MAX_BACKUP_PHOTOS = 500;
const MAX_PHOTO_B64 = 15_000_000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLOTS: Slot[] = ["am", "pm", "anytime"];
const METRICS: Metric[] = ["skin", "sleep", "energy", "confidence"];

type Result<T> = { ok: true; value: T } | { ok: false; error: string };
const fail = (error: string): Result<never> => ({ ok: false, error });
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isStringArray = (v: unknown, max = 1000) =>
  Array.isArray(v) && v.length <= max && v.every((x) => typeof x === "string" && x.length <= 200);

function validState(v: unknown): AppState | null | undefined {
  if (v === null) return null;
  if (!isObj(v) || v.version !== 1 || typeof v.startDate !== "string" || !DATE.test(v.startDate)) return undefined;
  const profile = parseProfile(v.profile);
  if (!profile) return undefined;

  if (!isObj(v.done)) return undefined;
  const done: Record<number, string[]> = {};
  for (const [day, ids] of Object.entries(v.done)) {
    if (!/^\d{1,3}$/.test(day) || !isStringArray(ids, 200)) return undefined;
    done[Number(day)] = ids as string[];
  }

  if (v.owned !== undefined && !isStringArray(v.owned, 200)) return undefined;

  let customizations: AppState["customizations"];
  if (v.customizations !== undefined) {
    const c = v.customizations;
    if (!isObj(c)) return undefined;
    if (c.hidden !== undefined && !isStringArray(c.hidden, 500)) return undefined;
    if (c.moved !== undefined && (!isObj(c.moved) || !Object.values(c.moved).every((s) => SLOTS.includes(s as Slot))))
      return undefined;
    if (
      c.custom !== undefined &&
      !(
        Array.isArray(c.custom) &&
        c.custom.length <= 50 &&
        c.custom.every(
          (t) =>
            isObj(t) &&
            typeof t.id === "string" &&
            t.id.startsWith("custom-") &&
            typeof t.title === "string" &&
            t.title.length <= 200 &&
            SLOTS.includes(t.slot as Slot),
        )
      )
    )
      return undefined;
    customizations = c as AppState["customizations"];
  }

  let checkins: AppState["checkins"];
  if (v.checkins !== undefined) {
    if (!isObj(v.checkins)) return undefined;
    for (const [date, entry] of Object.entries(v.checkins)) {
      if (!DATE.test(date) || !isObj(entry)) return undefined;
      for (const [k, val] of Object.entries(entry)) if (!METRICS.includes(k as Metric) || !isRating(val)) return undefined;
    }
    checkins = v.checkins as AppState["checkins"];
  }

  return {
    version: 1,
    profile,
    startDate: v.startDate,
    done,
    ...(v.owned ? { owned: v.owned as string[] } : {}),
    ...(customizations ? { customizations } : {}),
    ...(checkins ? { checkins } : {}),
  };
}

function validChat(v: unknown): ChatMessage[] | undefined {
  if (!Array.isArray(v) || v.length > 500) return undefined;
  const out: ChatMessage[] = [];
  for (const m of v) {
    if (!isObj(m) || (m.role !== "user" && m.role !== "model") || typeof m.text !== "string" || m.text.length > 20_000)
      return undefined;
    out.push({ role: m.role, text: m.text, ...(m.hadImage ? { hadImage: true } : {}) });
  }
  return out;
}

function validPhotos(v: unknown): BackupPhoto[] | undefined {
  if (!Array.isArray(v) || v.length > MAX_BACKUP_PHOTOS) return undefined;
  for (const p of v) {
    if (
      !isObj(p) ||
      typeof p.id !== "string" ||
      p.id.length > 100 ||
      typeof p.day !== "number" ||
      typeof p.date !== "string" ||
      !DATE.test(p.date) ||
      (p.pose !== "front" && p.pose !== "side") ||
      typeof p.createdAt !== "number" ||
      !["image/jpeg", "image/png", "image/webp"].includes(p.type as string) ||
      typeof p.data !== "string" ||
      p.data.length > MAX_PHOTO_B64 ||
      !/^[A-Za-z0-9+/]+=*$/.test(p.data)
    )
      return undefined;
  }
  return v as BackupPhoto[];
}

/** Checks a parsed backup file. Returns a plain-language error if it can't be restored. */
export function validateBackup(v: unknown): Result<BackupFile> {
  if (!isObj(v) || v.app !== "looksmax") return fail("That file isn't a Looksmax backup.");
  if (v.version !== 1) return fail("That backup was made by a newer version of Looksmax. Refresh the page and try again.");
  const state = validState(v.state);
  if (state === undefined) return fail("The plan in that backup is damaged, so nothing was restored.");
  const chat = validChat(v.chat ?? []);
  if (!chat) return fail("The chat history in that backup is damaged, so nothing was restored.");
  const photos = validPhotos(v.photos ?? []);
  if (!photos) return fail("The photos in that backup are damaged, so nothing was restored.");
  const theme: ThemeChoice = v.theme === "light" || v.theme === "system" ? v.theme : "dark";
  return {
    ok: true,
    value: {
      app: "looksmax",
      version: 1,
      exportedAt: typeof v.exportedAt === "string" ? v.exportedAt : "",
      state,
      chat,
      theme,
      photos,
    },
  };
}
