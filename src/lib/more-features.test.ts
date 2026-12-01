import { describe, expect, it } from "vitest";
import { validateBackup } from "./backupFormat";
import { dateForDay, metricSeries, trend } from "./checkins";
import { applyCustomizations, frequencyLabel, routineOverview } from "./customize";
import { GUIDE_FOR_TASK, GUIDES, guideBySlug } from "./guides";
import { tasksForDay } from "./plan";
import { shoppingList } from "./shopping";
import type { Profile } from "./types";

const profile: Profile = {
  age: 24,
  gender: "man",
  goals: ["skin", "hair", "grooming"],
  skinType: "oily",
  skinConcerns: ["acne"],
  hairType: "wavy",
  hairConcerns: [],
  facialHair: "beard",
  bodyGoal: "maintain",
  experience: "new",
  budget: "low",
  minutes: 40,
};

describe("customizations", () => {
  const day1 = tasksForDay(profile, 1);

  it("hides, moves and adds tasks", () => {
    const out = applyCustomizations(day1, {
      hidden: ["water"],
      moved: { "teeth-brush": "am" },
      custom: [{ id: "custom-1", title: "Take vitamin D", slot: "am" }],
    });
    const ids = out.map((t) => t.id);
    expect(ids).not.toContain("water");
    expect(out.find((t) => t.id === "teeth-brush")!.slot).toBe("am");
    expect(out.find((t) => t.id === "custom-1")).toMatchObject({ area: "custom", title: "Take vitamin D" });
    expect(out.length).toBe(day1.length);
  });

  it("leaves the plan untouched without changes", () => {
    expect(applyCustomizations(day1, undefined)).toBe(day1);
  });

  it("lists every plan task once with its frequency", () => {
    const overview = routineOverview(profile, { hidden: ["water"] });
    const ids = overview.map((e) => e.task.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(overview.find((e) => e.task.id === "skin-spf")!.days).toBe(30);
    expect(overview.find((e) => e.task.id === "water")!.hidden).toBe(true);
    expect(frequencyLabel(30)).toBe("Every day");
    expect(frequencyLabel(1)).toBe("Once");
  });

  it("drops shopping items for hidden tasks", () => {
    const ids = (hidden: string[]) => shoppingList(profile, { hidden }).map((i) => i.id);
    expect(ids([])).toContain("floss");
    expect(ids(["teeth-brush"])).not.toContain("floss");
  });
});

describe("check-ins", () => {
  it("maps plan days to dates across month ends", () => {
    expect(dateForDay("2026-11-30", 1)).toBe("2026-11-30");
    expect(dateForDay("2026-11-30", 3)).toBe("2026-12-02");
  });

  it("builds a series with gaps and a trend", () => {
    const checkins = {
      "2026-12-01": { skin: 2 },
      "2026-12-02": { skin: 3 },
      "2026-12-04": { skin: 4 },
      "2026-12-05": { skin: 5 },
    };
    const series = metricSeries(checkins, "2026-12-01", 5, "skin");
    expect(series.map((p) => p.value)).toEqual([2, 3, null, 4, 5]);
    expect(trend(series)).toMatchObject({ first: 2.5, last: 4.5, change: 2, logged: 4 });
    expect(trend(metricSeries({}, "2026-12-01", 5, "skin"))).toBeNull();
  });
});

describe("guides", () => {
  it("every task link points at a real guide", () => {
    for (const slug of Object.values(GUIDE_FOR_TASK)) expect(guideBySlug(slug)).toBeDefined();
  });
  it("has unique slugs and content", () => {
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
    for (const g of GUIDES) expect(g.sections.length).toBeGreaterThan(0);
  });
});

describe("validateBackup", () => {
  const good = {
    app: "looksmax",
    version: 1,
    exportedAt: "2026-12-01T00:00:00Z",
    theme: "light",
    state: {
      version: 1,
      profile,
      startDate: "2026-12-01",
      done: { 1: ["skin-spf"] },
      customizations: { hidden: ["water"], custom: [{ id: "custom-a", title: "Vitamin D", slot: "am" }] },
      checkins: { "2026-12-01": { skin: 3 } },
    },
    chat: [{ role: "user", text: "hi" }],
    photos: [{ id: "1", day: 1, date: "2026-12-01", pose: "front", createdAt: 1, type: "image/jpeg", data: "aGVsbG8=" }],
  };

  it("accepts a valid backup", () => {
    const r = validateBackup(good);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.state?.customizations?.hidden).toEqual(["water"]);
  });

  it("accepts a backup with no plan yet", () => {
    expect(validateBackup({ ...good, state: null, photos: [] }).ok).toBe(true);
  });

  it("rejects other files and damaged data", () => {
    const bad = [
      null,
      { app: "other" },
      { ...good, version: 2 },
      { ...good, state: { ...good.state, profile: { ...profile, age: 5 } } },
      { ...good, state: { ...good.state, checkins: { "2026-12-01": { skin: 9 } } } },
      { ...good, state: { ...good.state, customizations: { moved: { water: "noon" } } } },
      { ...good, photos: [{ ...good.photos[0], data: "<script>" }] },
      { ...good, chat: [{ role: "system", text: "x" }] },
    ];
    for (const b of bad) expect(validateBackup(b).ok).toBe(false);
  });
});
