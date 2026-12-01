"use client";

/* eslint-disable @next/next/no-img-element -- photos are local blob URLs, not optimizable assets */

import { useMemo, useRef, useState } from "react";
import { NeedsPlan } from "@/components/NeedsPlan";
import { TrendCharts } from "@/components/TrendCharts";
import { resizeToBlob } from "@/lib/image";
import { addPhoto, deletePhoto, type Pose, type ProgressPhoto, usePhotos, usePhotoUrls } from "@/lib/photos";
import { dayNumber, toDateKey } from "@/lib/plan";
import { useAppState } from "@/lib/store";
import { PLAN_LENGTH } from "@/lib/types";

const POSES: { value: Pose; label: string }[] = [
  { value: "front", label: "Front" },
  { value: "side", label: "Side" },
];

export default function ProgressPage() {
  const state = useAppState();
  const photos = usePhotos();
  const urls = usePhotoUrls(photos);
  const [pose, setPose] = useState<Pose>("front");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  if (state === undefined || photos === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (state === null)
    return <NeedsPlan title="Progress" text="Build your plan first, then track your check-ins and photos here." />;

  const day = Math.min(dayNumber(state.startDate), PLAN_LENGTH);
  const ofPose = (photos ?? []).filter((p) => p.pose === pose);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setSaving(true);
    setError(null);
    try {
      await addPhoto({ blob: await resizeToBlob(file), day, date: toDateKey(), pose });
    } catch {
      setError("That photo couldn't be saved. Try a JPEG or PNG, and check your browser allows site storage.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="display text-6xl sm:text-7xl">Progress</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        How you feel, day by day, and how you look, side by side. Everything here stays on this device.
      </p>

      <section className="mt-12" aria-labelledby="trends-heading">
        <h2 id="trends-heading" className="text-2xl font-bold">
          Check-in trends
        </h2>
        <p className="mt-1 mb-5 text-sm text-muted">Your daily 1–5 ratings from the Today screen.</p>
        <TrendCharts checkins={state.checkins} startDate={state.startDate} lastDay={day} />
      </section>

      <h2 className="mt-16 text-2xl font-bold">Photos</h2>
      <p className="mt-1 max-w-xl text-sm text-muted">
        The mirror lies; photos don&apos;t. Same spot, same light, relaxed face. Never uploaded.
      </p>

      {photos === null && (
        <p role="alert" className="mt-8 border-l-4 border-danger bg-surface px-5 py-4 font-semibold">
          This browser is blocking site storage, so photos can&apos;t be saved. Try a normal (not private) window.
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Pose" className="flex border border-line bg-surface">
          {POSES.map((p) => (
            <button
              key={p.value}
              type="button"
              role="radio"
              aria-checked={pose === p.value}
              onClick={() => setPose(p.value)}
              className={`px-5 py-3 font-semibold transition-colors ${
                pose === p.value ? "bg-ink text-bg" : "text-muted hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*"
          capture="user"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={saving || photos === null}
          onClick={() => input.current?.click()}
          className="bg-primary px-6 py-3 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px disabled:opacity-50"
        >
          {saving ? "Saving…" : `Add day ${day} ${pose} photo`}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-4 font-semibold text-danger">
          {error}
        </p>
      )}

      {ofPose.length >= 2 ? (
        <Compare key={pose} photos={ofPose} urls={urls} />
      ) : (
        <div className="mt-10 border border-dashed border-stone bg-surface px-6 py-10 text-center">
          <p className="text-lg font-semibold">
            {ofPose.length === 0 ? `Add your first ${pose} photo` : "Add one more to compare"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Face a window in daylight, phone at eye level, about an arm&apos;s length away. Once you have two {pose}{" "}
            photos, you can slide between them here.
          </p>
        </div>
      )}

      {(photos?.length ?? 0) > 0 && (
        <section className="mt-14" aria-labelledby="all-photos">
          <h2 id="all-photos" className="text-xl font-bold">
            All photos
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {photos!
              .slice()
              .reverse()
              .map((p) => (
                <li key={p.id} className="group relative border border-line bg-surface">
                  {urls[p.id] && (
                    <img src={urls[p.id]} alt={`Day ${p.day}, ${p.pose}`} className="aspect-[3/4] w-full object-cover" />
                  )}
                  <div className="flex items-center justify-between px-3 py-2 text-sm">
                    <span>
                      <span className="font-semibold">Day {p.day}</span>{" "}
                      <span className="text-muted">{p.pose}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete this day ${p.day} photo?`)) void deletePhoto(p.id);
                      }}
                      className="text-muted transition-colors hover:text-danger"
                      aria-label={`Delete day ${p.day} ${p.pose} photo`}
                    >
                      <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
                        <path d="M4 6h12M8 6V4h4v2m-6 0 .7 10h6.6L14 6" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Compare({ photos, urls }: { photos: ProgressPhoto[]; urls: Record<string, string> }) {
  const [beforeId, setBeforeId] = useState(photos[0].id);
  const [afterId, setAfterId] = useState(photos[photos.length - 1].id);
  const [split, setSplit] = useState(50);
  const byId = useMemo(() => Object.fromEntries(photos.map((p) => [p.id, p])), [photos]);
  // Fall back to first/last if a selected photo was deleted.
  const before = byId[beforeId] ?? photos[0];
  const after = byId[afterId] ?? photos[photos.length - 1];

  const picker = (label: string, value: string, onChange: (id: string) => void) => (
    <label className="flex items-center gap-2 text-sm font-semibold">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border border-line bg-surface px-3 py-2 font-normal"
      >
        {photos.map((p) => (
          <option key={p.id} value={p.id}>
            Day {p.day}, {new Date(`${p.date}T00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <section className="mt-10" aria-labelledby="compare-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="compare-heading" className="text-xl font-bold">
          Compare
        </h2>
        <div className="flex flex-wrap gap-4">
          {picker("Before", before.id, setBeforeId)}
          {picker("After", after.id, setAfterId)}
        </div>
      </div>

      <div className="relative mx-auto mt-5 aspect-[3/4] max-w-md select-none overflow-hidden border border-line bg-surface">
        {urls[before.id] && (
          <img src={urls[before.id]} alt={`Before: day ${before.day}`} className="absolute inset-0 size-full object-cover" />
        )}
        {urls[after.id] && (
          <img
            src={urls[after.id]}
            alt={`After: day ${after.day}`}
            className="absolute inset-0 size-full object-cover"
            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
          />
        )}
        <div aria-hidden className="absolute inset-y-0 w-0.5 bg-surface" style={{ left: `${split}%` }}>
          <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary px-2 py-1 text-xs font-bold text-primary-ink">
            ⟷
          </span>
        </div>
        <span className="absolute left-3 top-3 bg-ink/80 px-2 py-1 text-xs font-semibold text-bg">Day {before.day}</span>
        <span className="absolute right-3 top-3 bg-primary px-2 py-1 text-xs font-semibold text-primary-ink">
          Day {after.day}
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Slide between before and after"
          className="absolute inset-0 size-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="mt-3 text-center text-sm text-muted">Drag across the photo to compare.</p>
    </section>
  );
}
