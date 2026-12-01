/** Builds an .ics calendar file with daily morning and evening routine reminders. */

export interface ReminderOptions {
  /** First reminder date (local), YYYY-MM-DD. */
  startDate: string;
  /** How many days to repeat for. */
  days: number;
  /** Local times, HH:MM. */
  morning: string;
  evening: string;
  /** Link to the checklist, included in each reminder. */
  url: string;
  /** Used for stable event ids, so re-importing updates instead of duplicating. */
  uid: string;
  now?: Date;
}

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

const pad = (n: number) => String(n).padStart(2, "0");

function utcStamp(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(
    d.getUTCMinutes(),
  )}${pad(d.getUTCSeconds())}Z`;
}

/** Floating local time, so the reminder fires at the same clock time wherever the user is. */
function localStamp(date: string, time: string): string {
  const [h, m] = time.split(":");
  return `${date.replace(/-/g, "")}T${pad(Number(h))}${pad(Number(m))}00`;
}

export function isValidTime(t: string): boolean {
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  return !!m && Number(m[1]) < 24 && Number(m[2]) < 60;
}

export function buildRemindersIcs(o: ReminderOptions): string {
  const stamp = utcStamp(o.now ?? new Date());
  const days = Math.max(1, Math.floor(o.days));
  const event = (slot: "am" | "pm", time: string, title: string, body: string) => [
    "BEGIN:VEVENT",
    `UID:looksmax-${slot}-${o.uid}@looksmax`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${localStamp(o.startDate, time)}`,
    "DURATION:PT15M",
    `RRULE:FREQ=DAILY;COUNT=${days}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(`${body}\n${o.url}`)}`,
    `URL:${o.url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0M",
    `DESCRIPTION:${escapeText(title)}`,
    "END:VALARM",
    "END:VEVENT",
  ];

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Looksmax//30-day plan//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...event("am", o.morning, "Looksmax: morning routine", "Cleanse, moisturize, SPF, then the rest of today's checklist."),
    ...event("pm", o.evening, "Looksmax: evening routine", "Wash off the day and tick off what you did today."),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
