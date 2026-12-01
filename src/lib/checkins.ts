/** Daily 1–5 self-ratings, keyed by date (YYYY-MM-DD). */
export type Metric = "skin" | "sleep" | "energy" | "confidence";

export type CheckIn = Partial<Record<Metric, number>>;

export const METRICS: { id: Metric; label: string; question: string; low: string; high: string }[] = [
  { id: "skin", label: "Skin", question: "How does your skin look?", low: "Rough", high: "Clear" },
  { id: "sleep", label: "Sleep", question: "How well did you sleep?", low: "Badly", high: "Great" },
  { id: "energy", label: "Energy", question: "How's your energy?", low: "Drained", high: "Buzzing" },
  { id: "confidence", label: "Confidence", question: "How confident do you feel?", low: "Low", high: "High" },
];

export const isRating = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5;

/** Date key for a plan day, given the plan's start date. */
export function dateForDay(startDate: string, day: number): string {
  const [y, m, d] = startDate.split("-").map(Number);
  const date = new Date(y, m - 1, d + day - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export interface Point {
  day: number;
  date: string;
  value: number | null;
}

/** One metric across plan days 1..lastDay, with gaps where nothing was logged. */
export function metricSeries(
  checkins: Record<string, CheckIn> | undefined,
  startDate: string,
  lastDay: number,
  metric: Metric,
): Point[] {
  return Array.from({ length: Math.max(0, lastDay) }, (_, i) => {
    const date = dateForDay(startDate, i + 1);
    const v = checkins?.[date]?.[metric];
    return { day: i + 1, date, value: isRating(v) ? v : null };
  });
}

/** Average of the first and last (up to) 7 logged values, and the change between them. */
export function trend(points: Point[]): { first: number; last: number; change: number; logged: number } | null {
  const values = points.filter((p) => p.value !== null).map((p) => p.value as number);
  if (values.length < 2) return null;
  const n = Math.min(7, Math.floor(values.length / 2));
  const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  const first = avg(values.slice(0, n));
  const last = avg(values.slice(-n));
  return { first, last, change: last - first, logged: values.length };
}
