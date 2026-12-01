"use client";

import { useRef, useState } from "react";
import { createBackup, readBackup, restoreBackup } from "@/lib/backup";
import type { BackupFile } from "@/lib/backupFormat";
import { toDateKey } from "@/lib/plan";

/** Download everything as one file, or restore from one on a new phone or browser. */
export function BackupSection() {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);

  async function download() {
    setBusy(true);
    setMessage(null);
    try {
      const { blob, photos } = await createBackup();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `looksmax-backup-${toDateKey()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage({
        kind: "ok",
        text: `Backup downloaded${photos ? ` with ${photos} ${photos === 1 ? "photo" : "photos"}` : ""}. Keep it somewhere private: it contains your photos and chat.`,
      });
    } catch {
      setMessage({ kind: "error", text: "The backup couldn't be created. Try again." });
    } finally {
      setBusy(false);
    }
  }

  async function choose(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    const result = await readBackup(file);
    if (!result.ok) return setMessage({ kind: "error", text: result.error });
    setPending(result.value);
  }

  async function confirmRestore() {
    if (!pending) return;
    setBusy(true);
    try {
      await restoreBackup(pending);
      setMessage({ kind: "ok", text: "Restored. Everything from the backup is back." });
    } catch {
      setMessage({ kind: "error", text: "The backup couldn't be restored. Check this browser allows site storage." });
    } finally {
      setPending(null);
      setBusy(false);
    }
  }

  const summary = pending && [
    pending.state ? `a plan started ${pending.state.startDate}` : "no plan",
    `${pending.photos.length} ${pending.photos.length === 1 ? "photo" : "photos"}`,
    `${pending.chat.length} chat ${pending.chat.length === 1 ? "message" : "messages"}`,
  ];

  return (
    <section className="mx-auto mt-12 max-w-2xl border-t border-line pt-8" aria-labelledby="backup-heading">
      <h2 id="backup-heading" className="text-xl font-bold">
        Backup
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Save your plan, progress, check-ins, photos and chat as one file. Restore it on a new phone or browser to carry
        on where you left off.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={download}
          disabled={busy}
          className="bg-primary px-5 py-3 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px disabled:opacity-50"
        >
          Download backup
        </button>
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="border border-line px-5 py-3 font-semibold transition-colors hover:border-ink active:translate-y-px disabled:opacity-50"
        >
          Restore from backup
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            void choose(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {pending && summary && (
        <div role="alert" className="mt-5 border border-line bg-surface p-4">
          <p className="font-semibold">Replace everything on this device with this backup?</p>
          <p className="mt-1 text-sm text-muted">It contains {summary.join(", ")}. What&apos;s here now will be overwritten.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={confirmRestore}
              disabled={busy}
              className="bg-primary px-5 py-2.5 font-bold text-primary-ink transition hover:brightness-110 active:translate-y-px disabled:opacity-50"
            >
              Restore backup
            </button>
            <button type="button" onClick={() => setPending(null)} className="px-5 py-2.5 font-semibold hover:underline">
              Cancel
            </button>
          </div>
        </div>
      )}

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={`mt-4 text-sm font-semibold ${message.kind === "error" ? "text-danger" : "text-ink"}`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
