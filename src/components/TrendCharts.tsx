"use client";

import Link from "next/link";
import { useState } from "react";
import { type CheckIn, METRICS, metricSeries, type Point, trend } from "@/lib/checkins";

const W = 320;
const H = 150;
const PAD = { top: 12, right: 12, bottom: 22, left: 22 };

interface Props {
  checkins: Record<string, CheckIn> | undefined;
  startDate: string;
  /** Last plan day to show (today, capped at 30). */
  lastDay: number;
}

export function TrendCharts({ checkins, startDate, lastDay }: Props) {
  const [table, setTable] = useState(false);
  const series = METRICS.map((m) => ({ metric: m, points: metricSeries(checkins, startDate, lastDay, m.id) }));
  const logged = new Set(series.flatMap((s) => s.points.filter((p) => p.value !== null).map((p) => p.day))).size;

  if (logged < 2) {
    return (
      <div className="border border-dashed border-stone bg-surface px-6 py-10 text-center">
        <p className="text-lg font-semibold">{logged === 0 ? "No check-ins yet" : "One more check-in to see trends"}</p>
        <p className="mx-auto mt-2 max-w-md text-muted">
          Rate your skin, sleep, energy and confidence on the Today screen. It takes ten seconds, and after two days your
          trends show up here.
        </p>
        <Link
          href="/plan"
          className="mt-5 inline-block bg-primary px-6 py-3 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px"
        >
          Check in now
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {series.map(({ metric, points }) => (
          <MetricChart key={metric.id} label={metric.label} low={metric.low} high={metric.high} points={points} />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setTable((t) => !t)}
        aria-expanded={table}
        className="mt-4 text-sm font-semibold text-link underline-offset-4 hover:underline"
      >
        {table ? "Hide table" : "Show as table"}
      </button>
      {table && (
        <div className="mt-3 overflow-x-auto border border-line bg-surface">
          <table className="w-full text-sm tabular-nums">
            <caption className="sr-only">Daily check-in ratings, 1 to 5</caption>
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th scope="col" className="px-4 py-2 font-semibold">
                  Day
                </th>
                {METRICS.map((m) => (
                  <th key={m.id} scope="col" className="px-4 py-2 font-semibold">
                    {m.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {series[0].points
                .filter((_, i) => series.some((s) => s.points[i].value !== null))
                .map((p) => (
                  <tr key={p.day} className="border-b border-line last:border-0">
                    <th scope="row" className="px-4 py-2 text-left font-semibold">
                      Day {p.day}
                    </th>
                    {series.map((s) => (
                      <td key={s.metric.id} className="px-4 py-2">
                        {s.points[p.day - 1].value ?? "–"}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MetricChart({ label, low, high, points }: { label: string; low: string; high: string; points: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const days = Math.max(points.length, 7);
  const x = (day: number) => PAD.left + ((day - 1) / (days - 1)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + ((5 - v) / 4) * (H - PAD.top - PAD.bottom);
  const t = trend(points);
  const latest = [...points].reverse().find((p) => p.value !== null);

  // Break the line where days weren't logged.
  const runs: Point[][] = [];
  let run: Point[] = [];
  for (const p of points) {
    if (p.value !== null) run.push(p);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  const line = (run: Point[]) => run.map((p, i) => `${i ? "L" : "M"}${x(p.day)},${y(p.value!)}`).join("");
  const area = (run: Point[]) =>
    run.length > 1 ? `${line(run)}L${x(run[run.length - 1].day)},${y(1)}L${x(run[0].day)},${y(1)}Z` : "";

  const hovered = hover !== null ? points[hover - 1] : null;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const day = Math.round(((px - PAD.left) / (W - PAD.left - PAD.right)) * (days - 1)) + 1;
    setHover(Math.min(Math.max(day, 1), points.length));
  }

  const change = t ? Math.round(t.change * 10) / 10 : 0;
  return (
    <figure className="border border-line bg-surface p-4">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-bold">{label}</span>
        <span className="text-sm text-muted">
          {latest ? (
            <>
              <span className="font-semibold text-ink">{latest.value}/5</span> latest
            </>
          ) : null}
        </span>
      </figcaption>
      {t && (
        <p className="mt-1 text-sm text-muted">
          {change === 0
            ? "Steady since you started"
            : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} since ${
                Math.min(7, Math.floor(t.logged / 2)) === 1
                  ? "your first check-in"
                  : `your first ${Math.min(7, Math.floor(t.logged / 2))} check-ins`
              }`}
        </p>
      )}
      <div className="relative mt-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full touch-none text-muted"
          role="img"
          aria-label={`${label} ratings over ${points.length} days, from ${low} (1) to ${high} (5)`}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {[1, 3, 5].map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={1} />
              <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" fontSize={10} fill="currentColor">
                {v}
              </text>
            </g>
          ))}
          {[1, Math.ceil(days / 2), days].map((d) => (
            <text key={d} x={x(d)} y={H - 6} textAnchor="middle" fontSize={10} fill="currentColor">
              Day {d}
            </text>
          ))}
          {runs.map((run, i) => (
            <path key={`a${i}`} d={area(run)} fill="var(--chart)" opacity={0.12} />
          ))}
          {runs.map((run, i) => (
            <path
              key={`l${i}`}
              d={line(run)}
              fill="none"
              stroke="var(--chart)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {points
            .filter((p) => p.value !== null)
            .map((p) => (
              <circle
                key={p.day}
                cx={x(p.day)}
                cy={y(p.value!)}
                r={p.day === hover ? 5.5 : 4}
                fill="var(--chart)"
                stroke="var(--surface)"
                strokeWidth={2}
              />
            ))}
          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="var(--muted)"
              strokeWidth={1}
              pointerEvents="none"
            />
          )}
        </svg>
        {hovered && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 border border-line bg-surface-2 px-2.5 py-1.5 text-xs shadow-lg"
            style={{ left: `${Math.min(Math.max((x(hovered.day) / W) * 100, 12), 88)}%` }}
          >
            <span className="block text-sm font-bold text-ink">{hovered.value === null ? "Not logged" : `${hovered.value} of 5`}</span>
            <span className="text-muted">Day {hovered.day}</span>
          </div>
        )}
      </div>
    </figure>
  );
}
