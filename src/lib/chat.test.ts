import { describe, expect, it } from "vitest";
import { parseChatRequest, toGeminiContents } from "./chat";
import { buildSystemPrompt } from "./coachPrompt";
import type { Profile } from "./types";

const profile: Profile = {
  age: 24,
  gender: "man",
  goals: ["skin", "hair"],
  skinType: "oily",
  skinConcerns: ["acne"],
  hairType: "wavy",
  hairConcerns: [],
  facialHair: "stubble",
  bodyGoal: "lose-fat",
  experience: "new",
  budget: "low",
  minutes: 20,
};
const photo = { mimeType: "image/jpeg", data: "aGVsbG8=" };

describe("parseChatRequest", () => {
  it("accepts a normal request", () => {
    const r = parseChatRequest({ profile, day: 3, messages: [{ role: "user", text: "Hi" }] });
    expect(r.ok).toBe(true);
  });

  it("rejects a tampered profile", () => {
    for (const bad of [{ ...profile, age: 9 }, { ...profile, budget: "infinite" }, { ...profile, goals: ["x"] }, null]) {
      expect(parseChatRequest({ profile: bad, day: 1, messages: [{ role: "user", text: "Hi" }] }).ok).toBe(false);
    }
  });

  it("requires the conversation to end with the user", () => {
    const r = parseChatRequest({ profile, day: 1, messages: [{ role: "model", text: "Hello" }] });
    expect(r.ok).toBe(false);
  });

  it("drops a leading model message and trims long text", () => {
    const r = parseChatRequest({
      profile,
      day: 1,
      messages: [
        { role: "model", text: "Welcome" },
        { role: "user", text: "x".repeat(5000) },
      ],
    });
    if (!r.ok) throw new Error(r.error);
    expect(r.value.messages).toHaveLength(1);
    expect(r.value.messages[0].text).toHaveLength(2000);
  });

  it("accepts a photo only on the newest message", () => {
    const r = parseChatRequest({
      profile,
      day: 1,
      messages: [
        { role: "user", text: "old", image: photo },
        { role: "model", text: "ok" },
        { role: "user", text: "new", image: photo },
      ],
    });
    if (!r.ok) throw new Error(r.error);
    expect(r.value.messages[0].image).toBeUndefined();
    expect(r.value.messages[2].image).toEqual(photo);
  });

  it("rejects invalid photos", () => {
    for (const image of [{ mimeType: "image/gif", data: "aGVsbG8=" }, { mimeType: "image/png", data: "<script>" }]) {
      expect(parseChatRequest({ profile, day: 1, messages: [{ role: "user", text: "hi", image }] }).ok).toBe(false);
    }
  });

  it("refuses photo feedback for under-18s", () => {
    const r = parseChatRequest({
      profile: { ...profile, age: 16 },
      day: 1,
      messages: [{ role: "user", text: "rate me", image: photo }],
    });
    expect(r.ok).toBe(false);
  });
});

describe("toGeminiContents", () => {
  it("puts the photo before the text and notes earlier photos", () => {
    const contents = toGeminiContents([
      { role: "user", text: "first", hadImage: true },
      { role: "model", text: "reply" },
      { role: "user", text: "", image: { mimeType: "image/jpeg", data: "aGVsbG8=" } },
    ]);
    expect(contents[0].parts).toEqual([{ text: "[I shared a photo earlier] first" }]);
    expect(contents[2].parts[0]).toEqual({ inlineData: { mimeType: "image/jpeg", data: "aGVsbG8=" } });
    expect(contents[2].parts[1]).toEqual({ text: expect.stringContaining("photo") });
  });
});

describe("buildSystemPrompt", () => {
  it("fills in the profile and leaves no placeholders", () => {
    const prompt = buildSystemPrompt(profile, 5);
    expect(prompt).not.toMatch(/\{\{|undefined|NaN/);
    expect(prompt).toContain("Age: 24");
    expect(prompt).toContain("day 5");
    expect(prompt).toContain("bone smashing");
  });

  it("flags under-18s", () => {
    expect(buildSystemPrompt({ ...profile, age: 15 }, 1)).toContain("UNDER 18");
    expect(buildSystemPrompt(profile, 1)).not.toContain("UNDER 18");
  });
});
