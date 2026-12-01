"use client";

import type { ChatMessage } from "./chat";
import { createLocalStore } from "./localStore";

/** Saved conversation. Photos are never stored, only a marker that one was sent. */
interface ChatHistory {
  version: 1;
  messages: ChatMessage[];
}

const MAX_SAVED = 60;

const isHistory = (v: unknown): v is ChatHistory =>
  !!v && typeof v === "object" && (v as ChatHistory).version === 1 && Array.isArray((v as ChatHistory).messages);

const store = createLocalStore<ChatHistory>("looksmax:chat:v1", isHistory);

const EMPTY: ChatMessage[] = [];

export function useChatHistory(): ChatMessage[] | undefined {
  const value = store.useValue();
  return value === undefined ? undefined : (value?.messages ?? EMPTY);
}

export const getChat = (): ChatMessage[] => store.get()?.messages ?? [];

export function saveChat(messages: ChatMessage[]) {
  const clean = messages.slice(-MAX_SAVED).map(({ role, text, image, hadImage }) => ({
    role,
    text,
    ...(image || hadImage ? { hadImage: true } : {}),
  }));
  store.set({ version: 1, messages: clean });
}

export function clearChat() {
  store.set(null);
}
