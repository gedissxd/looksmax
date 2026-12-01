/** Completion helpers shared by the plan screen. Fill values are 0–1 per day, index 0 = day 1. */

/** Days where every task was ticked off. */
export function daysComplete(fill: number[]): number {
  return fill.filter((f) => f >= 1).length;
}

/**
 * Consecutive fully completed days ending today, or ending yesterday if today
 * isn't finished yet (so the streak doesn't look broken first thing in the morning).
 */
export function currentStreak(fill: number[], today: number): number {
  let day = Math.min(today, fill.length);
  if (day >= 1 && (fill[day - 1] ?? 0) < 1) day -= 1;
  let streak = 0;
  while (day >= 1 && (fill[day - 1] ?? 0) >= 1) {
    streak++;
    day--;
  }
  return streak;
}
