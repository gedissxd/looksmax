import { describe, expect, it } from "vitest";
import { dayNumber, focusAreas, milestones, tasksForDay, tipForDay } from "./plan";
import type { Profile } from "./types";
import { PLAN_LENGTH } from "./types";

const adult: Profile = {
  age: 24,
  gender: "man",
  goals: ["skin", "body"],
  skinType: "oily",
  skinConcerns: ["acne", "texture"],
  hairType: "wavy",
  hairConcerns: [],
  facialHair: "stubble",
  bodyGoal: "lose-fat",
  experience: "new",
  budget: "medium",
  minutes: 40,
};

const teen: Profile = { ...adult, age: 15 };
const days = Array.from({ length: PLAN_LENGTH }, (_, i) => i + 1);
const allText = (p: Profile) =>
  days
    .flatMap((d) => tasksForDay(p, d))
    .map((t) => `${t.title} ${t.detail ?? ""}`)
    .join("\n")
    .toLowerCase();

describe("focusAreas", () => {
  it("returns five areas led by the user's goals", () => {
    const areas = focusAreas(adult);
    expect(areas).toHaveLength(5);
    expect(areas.slice(0, 2).map((a) => a.id)).toEqual(["skin", "body"]);
  });

  it("puts style first when it is the only goal", () => {
    const p: Profile = { ...adult, goals: ["style"], skinConcerns: [], bodyGoal: "maintain" };
    expect(focusAreas(p)[0].id).toBe("style");
  });
});

describe("tasksForDay", () => {
  it("includes sunscreen every day", () => {
    for (const d of days) expect(tasksForDay(adult, d).some((t) => t.id === "skin-spf")).toBe(true);
  });

  it("never repeats a task id within a day", () => {
    for (const p of [adult, teen]) {
      for (const d of days) {
        const ids = tasksForDay(p, d).map((t) => t.id);
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
  });

  it("asks for before photos on day 1 and after photos on day 30", () => {
    expect(tasksForDay(adult, 1).some((t) => t.id === "progress-before")).toBe(true);
    expect(tasksForDay(adult, PLAN_LENGTH).some((t) => t.id === "progress-after")).toBe(true);
  });

  it("introduces actives only from week 2", () => {
    for (const d of days.slice(0, 7)) {
      const ids = tasksForDay(adult, d).map((t) => t.id);
      expect(ids).not.toContain("skin-bha");
      expect(ids).not.toContain("skin-retinoid");
    }
    const week2 = days.slice(7, 14).flatMap((d) => tasksForDay(adult, d).map((t) => t.id));
    expect(week2).toContain("skin-bha");
    expect(week2).toContain("skin-retinoid");
  });

  it("never schedules BHA and retinol on the same night", () => {
    for (const d of days) {
      const ids = tasksForDay(adult, d).map((t) => t.id);
      expect(ids.includes("skin-bha") && ids.includes("skin-retinoid")).toBe(false);
    }
  });

  it("keeps advice age-appropriate for under-18s", () => {
    const text = allText(teen);
    for (const banned of ["retinol", "calorie", "whitening", "kg of bodyweight"]) {
      expect(text).not.toContain(banned);
    }
    expect(text).toContain("8–10 hours");
  });

  it("never recommends unsafe practices", () => {
    const text = allText(adult);
    for (const banned of ["bone smash", "steroid", "sarm", "mewing", "fast for", "skip meals"]) {
      expect(text).not.toContain(banned);
    }
  });

  it("does fewer extras when the user has less time", () => {
    const busy: Profile = { ...adult, minutes: 10 };
    const count = (p: Profile) => days.reduce((n, d) => n + tasksForDay(p, d).length, 0);
    expect(count(busy)).toBeLessThan(count(adult));
  });
});

describe("tipForDay", () => {
  it("only shows tips from the user's focus areas", () => {
    const ids = new Set(focusAreas(adult).map((a) => a.id));
    for (const d of days) expect(ids.has(tipForDay(adult, d).area)).toBe(true);
  });
});

describe("milestones", () => {
  it("doesn't promise weight loss to under-18s", () => {
    const text = milestones(teen)
      .flatMap((m) => m.items)
      .join(" ");
    expect(text).not.toMatch(/kg|lb/);
  });
});

describe("dayNumber", () => {
  it("counts the start date as day 1", () => {
    expect(dayNumber("2026-12-01", new Date(2026, 11, 1, 23, 59))).toBe(1);
    expect(dayNumber("2026-12-01", new Date(2026, 11, 2, 0, 1))).toBe(2);
    expect(dayNumber("2026-11-02", new Date(2026, 11, 1))).toBe(30);
  });
});
