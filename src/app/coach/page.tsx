"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/Markdown";
import type { ChatImage, ChatMessage } from "@/lib/chat";
import { MAX_MESSAGE_CHARS } from "@/lib/chat";
import { clearChat, saveChat, useChatHistory } from "@/lib/chatStore";
import { resizeToDataUrl } from "@/lib/image";
import { dayNumber, isMinor } from "@/lib/plan";
import { useAppState } from "@/lib/store";

const SUGGESTIONS = [
  "What's the one change that would help me most right now?",
  "Which haircut would suit me, and what do I ask the barber for?",
  "Build me a 10-minute morning routine.",
  "How do I get a sharper jawline safely?",
];

/** Shrinks a photo to at most 1024px and re-encodes it as JPEG. */
async function preparePhoto(file: File): Promise<{ image: ChatImage; preview: string }> {
  const url = await resizeToDataUrl(file, 1024);
  return { image: { mimeType: "image/jpeg", data: url.split(",")[1] }, preview: url };
}

export default function CoachPage() {
  const state = useAppState();
  const history = useChatHistory();

  if (state === undefined || history === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (state === null) {
    return (
      <div className="mx-auto max-w-xl pt-16 text-center">
        <h1 className="display text-5xl">Meet your coach</h1>
        <p className="mt-4 text-lg text-muted">
          Build your plan first so the coach knows your goals, skin, hair and budget.
        </p>
        <Link
          href="/onboarding"
          className="mt-8 inline-block bg-primary px-8 py-4 text-lg font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px"
        >
          Build my plan
        </Link>
      </div>
    );
  }

  return (
    <Suspense>
      <Chat history={history} profile={state.profile} day={dayNumber(state.startDate)} />
    </Suspense>
  );
}

function Chat({
  history,
  profile,
  day,
}: {
  history: ChatMessage[];
  profile: NonNullable<ReturnType<typeof useAppState>>["profile"];
  day: number;
}) {
  // Next.js keeps this page alive between visits, so pick up every new question, not just the first.
  const q = useSearchParams().get("q");
  const [draft, setDraft] = useState("");
  const [appliedQ, setAppliedQ] = useState<string | null>(null);
  if (q !== appliedQ) {
    setAppliedQ(q);
    if (q) setDraft(q.slice(0, MAX_MESSAGE_CHARS));
  }
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!q) return;
    inputRef.current?.focus();
    // Drop ?q= so a reload doesn't refill the box, and the same question can be asked again later.
    window.history.replaceState(null, "", "/coach");
  }, [q]);
  const [photo, setPhoto] = useState<{ image: ChatImage; preview: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState<ChatMessage[] | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const photosAllowed = !isMinor(profile);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [history.length, busy]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(outgoing: ChatMessage[]) {
    setBusy(true);
    setError(null);
    setRetry(outgoing);
    saveChat(outgoing);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, day, messages: outgoing }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "The coach couldn't reply just now. Try again in a moment.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        saveChat([...outgoing, { role: "model", text: reply }]);
      }
      setRetry(null);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(text: string) {
    const trimmed = text.trim().slice(0, MAX_MESSAGE_CHARS);
    if (busy || (!trimmed && !photo)) return;
    const message: ChatMessage = { role: "user", text: trimmed, ...(photo ? { image: photo.image } : {}) };
    setDraft("");
    setPhoto(null);
    void send([...history, message]);
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      setPhoto(await preparePhoto(file));
    } catch {
      setError("That photo couldn't be opened. Try a JPEG or PNG.");
    }
  }

  const empty = history.length === 0;

  return (
    <div className="mx-auto flex max-w-3xl flex-col pt-8 sm:pt-12">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="display text-6xl sm:text-7xl">Ask Max</h1>
          <p className="mt-2 text-muted">Your AI coach. It knows your goals and where you are in your plan.</p>
        </div>
        {!empty && (
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              clearChat();
              setError(null);
            }}
            className="shrink-0 border-2 border-line px-4 py-2 text-sm font-semibold transition-colors hover:border-ink active:translate-y-px"
          >
            Clear chat
          </button>
        )}
      </header>

      <div className="mt-8 flex-1 space-y-6" aria-live="polite">
        {empty && (
          <div>
            <p className="font-semibold">Try asking</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submit(s)}
                  className="border-2 border-line bg-surface px-4 py-2.5 text-left font-semibold transition-colors hover:border-ink active:translate-y-px"
                >
                  {s}
                </button>
              ))}
              {photosAllowed && (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="border-2 border-dashed border-primary px-4 py-2.5 text-left font-semibold text-link hover:bg-primary-soft"
                >
                  Get feedback on a photo
                </button>
              )}
            </div>
          </div>
        )}

        {history.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%] bg-primary px-5 py-3 text-primary-ink">
                {m.hadImage && <p className="mb-1 text-sm font-semibold opacity-80">Photo sent</p>}
                {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
              </div>
            </div>
          ) : (
            <div key={i} className="max-w-[92%] leading-relaxed">
              <p className="mb-1 text-sm font-bold text-muted">Max</p>
              <Markdown text={m.text} />
            </div>
          ),
        )}

        {busy && history[history.length - 1]?.role === "user" && (
          <div>
            <p className="mb-1 text-sm font-bold text-muted">Max</p>
            <p className="text-muted">Thinking…</p>
          </div>
        )}

        {error && (
          <div role="alert" className="border-l-4 border-danger bg-surface px-5 py-4">
            <p className="font-semibold">{error}</p>
            {retry && (
              <button
                type="button"
                onClick={() => void send(retry)}
                className="mt-2 font-semibold text-link underline-offset-4 hover:underline"
              >
                Try again
              </button>
            )}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-8 bg-bg pb-4 pt-3 sm:bottom-0"
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
      >
        {photo && (
          <div className="mb-3 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img src={photo.preview} alt="Photo to send" className="size-16 object-cover" />
            <button type="button" onClick={() => setPhoto(null)} className="text-sm font-semibold text-muted hover:text-ink">
              Remove photo
            </button>
          </div>
        )}
        <div className="flex items-end gap-2 border-2 border-line bg-surface p-2 focus-within:border-primary">
          {photosAllowed && (
            <>
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  void onPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                aria-label="Add a photo"
                className="flex size-11 shrink-0 items-center justify-center text-muted hover:bg-primary-soft hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
              </button>
            </>
          )}
          <label htmlFor="coach-input" className="sr-only">
            Message Max
          </label>
          <textarea
            id="coach-input"
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={MAX_MESSAGE_CHARS}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit(draft);
              }
            }}
            placeholder={photo ? "Add a question about your photo (optional)" : "Ask about skin, hair, style, fitness…"}
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 focus:outline-none focus-visible:outline-none"
            style={{ fieldSizing: "content" } as React.CSSProperties}
          />
          <button
            type="submit"
            disabled={busy || (!draft.trim() && !photo)}
            className="h-11 shrink-0 bg-primary px-5 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px disabled:opacity-40"
          >
            Send
          </button>
        </div>
        <p className="mt-2 px-2 text-xs leading-relaxed text-muted">
          Replies come from Google Gemini and can be wrong. Messages{photosAllowed ? " and photos" : ""} are sent to Google
          to write replies; your chat history stays on this device. Not medical advice.
        </p>
      </form>
    </div>
  );
}
