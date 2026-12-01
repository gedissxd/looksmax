"use client";

import { useState } from "react";
import { buildRemindersIcs, isValidTime } from "@/lib/calendar";
import { toDateKey } from "@/lib/plan";

/** Downloads a calendar file with a daily morning and evening reminder for the rest of the plan. */
export function RemindersCard({ daysLeft, planId }: { daysLeft: number; planId: string }) {
  const [morning, setMorning] = useState("07:30");
  const [evening, setEvening] = useState("21:30");
  const [added, setAdded] = useState(false);
  const valid = isValidTime(morning) && isValidTime(evening);

  function download() {
    const ics = buildRemindersIcs({
      startDate: toDateKey(),
      days: daysLeft,
      morning,
      evening,
      url: `${window.location.origin}/plan`,
      uid: planId,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "looksmax-reminders.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setAdded(true);
  }

  const timeField = (label: string, value: string, onChange: (v: string) => void) => (
    <label className="flex-1 text-sm font-semibold">
      {label}
      <input
        type="time"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setAdded(false);
        }}
        className="mt-1 block w-full border border-line bg-bg px-3 py-2 font-normal tabular-nums focus:border-primary focus:outline-none"
      />
    </label>
  );

  return (
    <section aria-labelledby="reminders-heading" className="border border-line bg-surface p-5">
      <h2 id="reminders-heading" className="text-xl font-bold">
        Daily reminders
      </h2>
      <p className="mt-1 text-sm text-muted">
        Get a nudge for your morning and evening routine for the next {daysLeft} {daysLeft === 1 ? "day" : "days"}. Works
        with Apple, Google and Outlook calendars.
      </p>
      <div className="mt-4 flex gap-3">
        {timeField("Morning", morning, setMorning)}
        {timeField("Evening", evening, setEvening)}
      </div>
      <button
        type="button"
        disabled={!valid}
        onClick={download}
        className="mt-4 w-full bg-primary px-5 py-3 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px disabled:opacity-50"
      >
        Add reminders to my calendar
      </button>
      <p className="mt-2 text-xs text-muted" aria-live="polite">
        {added
          ? "Downloaded. Open the file to add the reminders, if your calendar doesn't open it automatically."
          : "Downloads a small calendar file. Nothing is shared."}
      </p>
    </section>
  );
}
