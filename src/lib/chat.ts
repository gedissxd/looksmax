import type { Profile } from "./types";
import { MIN_AGE } from "./types";

export interface ChatImage {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  /** Base64, no data: prefix. */
  data: string;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  /** Only sent with the newest user message; never stored. */
  image?: ChatImage;
  /** Stored in history to show that a photo was attached. */
  hadImage?: boolean;
}

export interface ChatRequest {
  profile: Profile;
  day: number;
  messages: ChatMessage[];
}

export const MAX_MESSAGE_CHARS = 2000;
export const MAX_HISTORY = 20;
/** Base64 length limit, roughly 1.5 MB of image data. */
export const MAX_IMAGE_B64 = 2_000_000;

const ENUMS: { [K in keyof Profile]?: readonly string[] } = {
  gender: ["man", "woman", "unspecified"],
  skinType: ["oily", "dry", "combination", "normal", "sensitive"],
  hairType: ["straight", "wavy", "curly", "coily"],
  facialHair: ["beard", "stubble", "clean-shaven", "none"],
  bodyGoal: ["lose-fat", "build-muscle", "maintain"],
  experience: ["new", "some", "regular"],
  budget: ["low", "medium", "high"],
};
const LISTS: { [K in keyof Profile]?: readonly string[] } = {
  goals: ["skin", "hair", "body", "style", "grooming", "confidence"],
  skinConcerns: ["acne", "texture", "dark-circles", "dark-spots", "dullness"],
  hairConcerns: ["thinning", "dandruff", "frizz", "oily-scalp"],
};

export function parseProfile(value: unknown): Profile | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Record<string, unknown>;
  if (typeof p.age !== "number" || !Number.isInteger(p.age) || p.age < MIN_AGE || p.age > 100) return null;
  if (![10, 20, 40].includes(p.minutes as number)) return null;
  for (const [key, allowed] of Object.entries(ENUMS)) {
    if (!allowed!.includes(p[key] as string)) return null;
  }
  for (const [key, allowed] of Object.entries(LISTS)) {
    const v = p[key];
    if (!Array.isArray(v) || v.length > allowed!.length || !v.every((x) => allowed!.includes(x))) return null;
  }
  return p as unknown as Profile;
}

function parseImage(value: unknown): ChatImage | null | undefined {
  if (value === undefined) return undefined;
  if (!value || typeof value !== "object") return null;
  const img = value as Record<string, unknown>;
  if (!["image/jpeg", "image/png", "image/webp"].includes(img.mimeType as string)) return null;
  if (typeof img.data !== "string" || img.data.length > MAX_IMAGE_B64 || !/^[A-Za-z0-9+/]+=*$/.test(img.data))
    return null;
  return { mimeType: img.mimeType as ChatImage["mimeType"], data: img.data };
}

/** Validates an incoming chat request. Returns an error message when it isn't acceptable. */
export function parseChatRequest(body: unknown): { ok: true; value: ChatRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const b = body as Record<string, unknown>;

  const profile = parseProfile(b.profile);
  if (!profile) return { ok: false, error: "Your profile is missing or out of date. Re-save it on the Profile page." };

  const day = typeof b.day === "number" && Number.isInteger(b.day) && b.day >= 1 ? b.day : 1;

  if (!Array.isArray(b.messages) || b.messages.length === 0) return { ok: false, error: "Send a message first." };
  const raw = b.messages.slice(-MAX_HISTORY);
  const messages: ChatMessage[] = [];
  for (let i = 0; i < raw.length; i++) {
    const m = raw[i] as Record<string, unknown>;
    if (!m || (m.role !== "user" && m.role !== "model") || typeof m.text !== "string")
      return { ok: false, error: "Invalid message." };
    const text = m.text.trim().slice(0, MAX_MESSAGE_CHARS);
    const isLast = i === raw.length - 1;
    const image = isLast ? parseImage(m.image) : undefined;
    if (image === null) return { ok: false, error: "That photo couldn't be read. Try a JPEG or PNG under 1.5 MB." };
    if (!text && !image) continue;
    messages.push({ role: m.role, text, ...(image ? { image } : {}), ...(m.hadImage ? { hadImage: true } : {}) });
  }

  // Gemini needs the conversation to start with the user and end with the user.
  while (messages.length && messages[0].role !== "user") messages.shift();
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") return { ok: false, error: "Send a message first." };
  if (last.image && profile.age < 18) {
    return { ok: false, error: "Photo feedback is for ages 18 and up. You can still ask anything in text." };
  }

  return { ok: true, value: { profile, day, messages } };
}

/** Converts chat messages to Gemini `contents`. */
export function toGeminiContents(messages: ChatMessage[]) {
  return messages.map((m) => {
    const parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[] = [];
    if (m.image) parts.push({ inlineData: { mimeType: m.image.mimeType, data: m.image.data } });
    const text = m.text || (m.image ? "Here's a photo of me. What would improve my look?" : "");
    parts.push({ text: m.hadImage && !m.image ? `[I shared a photo earlier] ${text}` : text });
    return { role: m.role, parts };
  });
}
