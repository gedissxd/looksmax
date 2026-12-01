import { describe, expect, it } from "vitest";
import { buildRemindersIcs, isValidTime } from "./calendar";
import { currentStreak, daysComplete } from "./progress";
import { shoppingList, totalCost } from "./shopping";
import type { Profile } from "./types";

const adult: Profile = {
  age: 25,
  gender: "man",
  goals: ["skin", "hair", "grooming"],
  skinType: "oily",
  skinConcerns: ["acne", "texture"],
  hairType: "wavy",
  hairConcerns: ["dandruff"],
  facialHair: "beard",
  bodyGoal: "maintain",
  experience: "new",
  budget: "low",
  minutes: 40,
};

describe("shoppingList", () => {
  it("always includes the skincare essentials", () => {
    const ids = shoppingList(adult).map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["cleanser", "moisturizer", "spf"]));
  });

  it("matches products to the user's concerns and hair", () => {
    const items = shoppingList(adult);
    const ids = items.map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["bha", "retinol", "shampoo", "styling", "beardOil", "trimmer"]));
    expect(items.find((i) => i.id === "shampoo")!.name).toContain("Anti-dandruff");
    expect(items.find((i) => i.id === "cleanser")!.name).toContain("Gel");
  });

  it("never lists the same product twice", () => {
    const ids = shoppingList(adult).map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("leaves out retinol and whitening for under-18s", () => {
    const ids = shoppingList({ ...adult, age: 15, budget: "high" }).map((i) => i.id);
    expect(ids).not.toContain("retinol");
    expect(ids).not.toContain("whitening");
  });

  it("prices follow the budget", () => {
    const low = totalCost(shoppingList(adult));
    const high = totalCost(shoppingList({ ...adult, budget: "high" }));
    expect(high[0]).toBeGreaterThan(low[0]);
  });

  it("suggests a cream cleanser for dry skin", () => {
    const item = shoppingList({ ...adult, skinType: "dry" }).find((i) => i.id === "cleanser")!;
    expect(item.name).toContain("cream");
  });
});

describe("progress", () => {
  const fill = [1, 1, 0.5, 1, 1, 1, 0.2, 0, 0, 0];
  it("counts fully completed days", () => {
    expect(daysComplete(fill)).toBe(5);
  });
  it("counts the streak up to today, or yesterday if today isn't done", () => {
    expect(currentStreak(fill, 6)).toBe(3);
    expect(currentStreak(fill, 7)).toBe(3);
    expect(currentStreak(fill, 8)).toBe(0);
    expect(currentStreak([0], 1)).toBe(0);
  });
});

describe("buildRemindersIcs", () => {
  const ics = buildRemindersIcs({
    startDate: "2026-12-05",
    days: 26,
    morning: "7:30",
    evening: "21:45",
    url: "https://example.com/plan",
    uid: "2026-12-01",
    now: new Date(Date.UTC(2026, 11, 5, 10, 0, 0)),
  });

  it("creates two daily events for the remaining days", () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).toContain("DTSTART:20261205T073000");
    expect(ics).toContain("DTSTART:20261205T214500");
    expect(ics.match(/RRULE:FREQ=DAILY;COUNT=26/g)).toHaveLength(2);
    expect(ics).toContain("DTSTAMP:20261205T100000Z");
  });

  it("uses CRLF line endings and escapes text", () => {
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
    expect(ics).toContain("Cleanse\\, moisturize\\, SPF");
  });

  it("validates times", () => {
    expect(isValidTime("07:30")).toBe(true);
    expect(isValidTime("24:00")).toBe(false);
    expect(isValidTime("7")).toBe(false);
  });
});
