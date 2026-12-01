"use client";

import { useMemo } from "react";
import { NeedsPlan } from "@/components/NeedsPlan";
import { shoppingList, totalCost, type ShoppingItem } from "@/lib/shopping";
import { toggleOwned, useAppState } from "@/lib/store";
import type { AreaId } from "@/lib/types";

const AREA_TITLE: Partial<Record<AreaId, string>> = {
  skin: "Skin",
  teeth: "Teeth",
  hair: "Hair",
  grooming: "Grooming",
  nutrition: "Everyday",
  style: "Style",
};

const money = ([a, b]: [number, number]) => (a === b ? `$${a}` : `$${a}–${b}`);

export default function ShopPage() {
  const state = useAppState();
  const items = useMemo(() => (state ? shoppingList(state.profile, state.customizations) : []), [state]);

  if (state === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (state === null)
    return <NeedsPlan title="Your shopping list" text="Build your plan first and we'll list exactly what you need." />;

  const owned = state.owned ?? [];
  const essentials = items.filter((i) => i.essential);
  const extras = items.filter((i) => !i.essential);
  const toBuy = essentials.filter((i) => !owned.includes(i.id));
  const [low, high] = totalCost(toBuy);

  return (
    <div className="pt-8 sm:pt-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <div className="min-w-0">
          <h1 className="display text-6xl sm:text-7xl">Shopping list</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Everything your 30-day plan uses, matched to your skin, hair and budget. Tick what you already have.
          </p>

          <ItemGroups title="Essentials" items={essentials} owned={owned} />
          {extras.length > 0 && <ItemGroups title="Nice to have" items={extras} owned={owned} />}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border border-line bg-surface p-6">
            <h2 className="text-sm font-semibold text-muted">Left to buy</h2>
            <p className="display mt-2 text-5xl">{toBuy.length === 0 ? "All set" : money([low, high])}</p>
            <p className="mt-2 text-sm text-muted">
              {toBuy.length === 0
                ? "You have every essential. Nice."
                : `${toBuy.length} essential ${toBuy.length === 1 ? "item" : "items"}, at ${
                    state.profile.budget === "low" ? "drugstore" : state.profile.budget === "medium" ? "mid-range" : "premium"
                  } prices.`}
            </p>
            <div className="mt-5 h-1.5 bg-line" aria-hidden>
              <div
                className="h-full bg-primary transition-[width] duration-500"
                style={{ width: `${essentials.length ? ((essentials.length - toBuy.length) / essentials.length) * 100 : 0}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">
              {essentials.length - toBuy.length} of {essentials.length} essentials owned
            </p>
          </div>
          <div className="mt-4 border-l-4 border-scarlet bg-surface p-5 text-sm leading-relaxed">
            <p className="font-semibold">Skip the hype</p>
            <p className="mt-1 text-muted">
              No supplements, jaw gadgets or anything injected. Expensive rarely means better: pick fragrance-free basics
              and patch-test new products on your jaw for a day first.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ItemGroups({ title, items, owned }: { title: string; items: ShoppingItem[]; owned: string[] }) {
  const areas = [...new Set(items.map((i) => i.area))];
  return (
    <section className="mt-12" aria-labelledby={`group-${title}`}>
      <h2 id={`group-${title}`} className="text-2xl font-bold">
        {title}
      </h2>
      <div className="mt-5 space-y-8">
        {areas.map((area) => (
          <div key={area}>
            <h3 className="mb-3 text-sm font-semibold text-muted">{AREA_TITLE[area] ?? "Other"}</h3>
            <ul className="divide-y divide-line border border-line bg-surface">
              {items
                .filter((i) => i.area === area)
                .map((item) => {
                  const have = owned.includes(item.id);
                  return (
                    <li key={item.id}>
                      <label className="flex cursor-pointer gap-4 px-5 py-4 transition-colors hover:bg-primary-soft/40">
                        <input type="checkbox" className="peer sr-only" checked={have} onChange={() => toggleOwned(item.id)} />
                        <span
                          aria-hidden
                          className={`mt-0.5 flex size-6 shrink-0 items-center justify-center border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                            have ? "border-primary bg-primary text-primary-ink" : "border-muted"
                          }`}
                        >
                          {have && (
                            <svg viewBox="0 0 16 16" className="tick-in size-3.5" fill="none" stroke="currentColor" strokeWidth={2.5}>
                              <path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block font-semibold ${have ? "text-muted line-through decoration-2" : ""}`}>
                            {item.name}
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-muted">{item.why}</span>
                        </span>
                        <span className="shrink-0 pt-0.5 text-sm font-semibold tabular-nums">{money(item.price)}</span>
                      </label>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
