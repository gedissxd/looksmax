"use client";

import Link from "next/link";
import { type CheckIn, METRICS } from "@/lib/checkins";
import { setCheckin } from "@/lib/store";

/** Ten-second daily check-in: four 1–5 ratings, saved as soon as they're tapped. */
export function CheckInCard({ date, entry, label }: { date: string; entry: CheckIn | undefined; label: string }) {
  const answered = METRICS.filter((m) => entry?.[m.id]).length;
  return (
    <section aria-labelledby="checkin-heading" className="border border-line bg-surface/80 p-5 backdrop-blur sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="checkin-heading" className="text-xl font-bold">
          {label}
        </h2>
        <span className="text-sm tabular-nums text-muted" aria-live="polite">
          {answered === METRICS.length ? "Saved" : `${answered}/${METRICS.length}`}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">Rate each from 1 to 5. Over time you&apos;ll see what&apos;s improving.</p>
      <div className="mt-5 space-y-4">
        {METRICS.map((m) => (
          <fieldset key={m.id}>
            <legend className="mb-2 flex w-full justify-between text-sm font-semibold">
              <span>{m.question}</span>
            </legend>
            <div className="flex items-center gap-2">
              <span className="w-14 shrink-0 text-xs text-muted">{m.low}</span>
              <div className="grid flex-1 grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => {
                  const on = entry?.[m.id] === n;
                  return (
                    <label key={n} className="cursor-pointer">
                      <input
                        type="radio"
                        name={`checkin-${m.id}-${date}`}
                        className="peer sr-only"
                        checked={on}
                        onChange={() => setCheckin(date, m.id, n)}
                        aria-label={`${m.label} ${n} of 5`}
                      />
                      <span
                        className={`flex h-10 items-center justify-center border text-sm font-bold tabular-nums transition peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                          on
                            ? "border-primary bg-primary text-primary-ink shadow-glow"
                            : "border-line bg-surface-2 text-muted hover:border-ink hover:text-ink"
                        }`}
                      >
                        {n}
                      </span>
                    </label>
                  );
                })}
              </div>
              <span className="w-14 shrink-0 text-right text-xs text-muted">{m.high}</span>
            </div>
          </fieldset>
        ))}
      </div>
      <Link href="/progress" className="mt-5 inline-block text-sm font-semibold text-link underline-offset-4 hover:underline">
        See your trends
      </Link>
    </section>
  );
}
