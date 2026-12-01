import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const generateContentStream = vi.fn();

vi.mock("@google/genai", () => {
  class ApiError extends Error {
    status: number;
    constructor({ message, status }: { message: string; status: number }) {
      super(message);
      this.status = status;
    }
  }
  return {
    ApiError,
    GoogleGenAI: class {
      models = { generateContentStream };
    },
  };
});

const { POST } = await import("./route");
const { ApiError } = await import("@google/genai");

const profile = {
  age: 24,
  gender: "man",
  goals: ["skin"],
  skinType: "oily",
  skinConcerns: [],
  hairType: "wavy",
  hairConcerns: [],
  facialHair: "stubble",
  bodyGoal: "maintain",
  experience: "new",
  budget: "low",
  minutes: 20,
};

let ipCounter = 0;
const request = (body: unknown) =>
  new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.0.${++ipCounter}` },
    body: JSON.stringify(body),
  });

async function* chunks(...texts: string[]) {
  for (const text of texts) yield { text };
}

describe("POST /api/chat", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GEMINI_MODEL", "");
    vi.stubEnv("GEMINI_FALLBACK_MODELS", undefined);
    generateContentStream.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllEnvs());

  it("streams the model's reply as plain text", async () => {
    generateContentStream.mockResolvedValue(chunks("Use ", "SPF ", "daily."));
    const res = await POST(request({ profile, day: 2, messages: [{ role: "user", text: "Tip?" }] }));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("Use SPF daily.");

    const call = generateContentStream.mock.calls[0][0];
    expect(call.model).toBe("gemini-3.8-flash");
    expect(call.contents).toEqual([{ role: "user", parts: [{ text: "Tip?" }] }]);
    expect(call.config.systemInstruction).toContain("day 2");
  });

  it("uses GEMINI_MODEL when set", async () => {
    vi.stubEnv("GEMINI_MODEL", "gemini-custom");
    generateContentStream.mockResolvedValue(chunks("ok"));
    await (await POST(request({ profile, day: 1, messages: [{ role: "user", text: "Hi" }] }))).text();
    expect(generateContentStream.mock.calls[0][0].model).toBe("gemini-custom");
  });

  it("falls back to a lighter model when the main one is overloaded", async () => {
    generateContentStream
      .mockRejectedValueOnce(new ApiError({ message: "high demand", status: 503 }))
      .mockResolvedValueOnce(chunks("Backup ", "reply."));
    const res = await POST(request({ profile, day: 1, messages: [{ role: "user", text: "Hi" }] }));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("Backup reply.");
    expect(generateContentStream.mock.calls.map((c) => c[0].model)).toEqual([
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ]);
  });

  it("doesn't retry other models for a bad key", async () => {
    generateContentStream.mockRejectedValue(new ApiError({ message: "API key not valid", status: 400 }));
    const res = await POST(request({ profile, day: 1, messages: [{ role: "user", text: "Hi" }] }));
    expect(res.status).toBe(502);
    expect(generateContentStream).toHaveBeenCalledTimes(1);
  });

  it("uses only GEMINI_FALLBACK_MODELS when set, and reports when all are busy", async () => {
    vi.stubEnv("GEMINI_FALLBACK_MODELS", "backup-a, backup-b");
    generateContentStream.mockRejectedValue(new ApiError({ message: "high demand", status: 503 }));
    const res = await POST(request({ profile, day: 1, messages: [{ role: "user", text: "Hi" }] }));
    expect(generateContentStream.mock.calls.map((c) => c[0].model)).toEqual([
      "gemini-3.8-flash",
      "backup-a",
      "backup-b",
    ]);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toContain("very busy");
  });

  it("explains how to switch the coach on when there's no key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const res = await POST(request({ profile, day: 1, messages: [{ role: "user", text: "Hi" }] }));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toContain("GEMINI_API_KEY");
  });

  it("rejects invalid requests before calling Gemini", async () => {
    const res = await POST(request({ profile: { ...profile, age: 5 }, day: 1, messages: [] }));
    expect(res.status).toBe(400);
    expect(generateContentStream).not.toHaveBeenCalled();
  });

  it("turns a free-tier limit into a friendly message", async () => {
    generateContentStream.mockRejectedValue(new ApiError({ message: "quota", status: 429 }));
    const res = await POST(request({ profile, day: 1, messages: [{ role: "user", text: "Hi" }] }));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toContain("free AI limit");
  });

  it("limits how fast one visitor can send messages", async () => {
    generateContentStream.mockImplementation(async () => chunks("ok"));
    const send = () =>
      POST(
        new Request("http://localhost/api/chat", {
          method: "POST",
          headers: { "x-forwarded-for": "203.0.113.9" },
          body: JSON.stringify({ profile, day: 1, messages: [{ role: "user", text: "Hi" }] }),
        }),
      );
    for (let i = 0; i < 30; i++) expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(429);
  });
});
