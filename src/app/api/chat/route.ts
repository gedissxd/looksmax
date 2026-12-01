import { ApiError, GoogleGenAI } from "@google/genai";
import { parseChatRequest, toGeminiContents } from "@/lib/chat";
import { buildSystemPrompt } from "@/lib/coachPrompt";

const DEFAULT_MODEL = "gemini-3.8-flash";

// A simple per-instance limit so one visitor can't use up the free daily quota.
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const jsonError = (error: string, status: number) => Response.json({ error }, { status });

function friendlyError(err: unknown): { message: string; status: number } {
  const status = err instanceof ApiError ? err.status : 0;
  if (status === 429)
    return { message: "The free AI limit has been reached for now. Wait a minute and try again.", status: 429 };
  if (status === 400 || status === 403 || status === 401)
    return { message: "The AI coach isn't set up correctly. Check the Gemini API key and model name.", status: 502 };
  if (status === 404) return { message: "The configured Gemini model wasn't found. Check GEMINI_MODEL.", status: 502 };
  return { message: "The coach couldn't reply just now. Try again in a moment.", status: 502 };
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonError("The AI coach isn't switched on yet. Add a free GEMINI_API_KEY to the server settings.", 503);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return jsonError("You're sending messages very fast. Take a breather and try again in a few minutes.", 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request.", 400);
  }
  const parsed = parseChatRequest(body);
  if (!parsed.ok) return jsonError(parsed.error, 400);
  const { profile, day, messages } = parsed.value;

  const ai = new GoogleGenAI({ apiKey });
  let stream: AsyncGenerator<{ text?: string }>;
  try {
    stream = await ai.models.generateContentStream({
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
      contents: toGeminiContents(messages),
      config: {
        systemInstruction: buildSystemPrompt(profile, day),
        temperature: 0.7,
        maxOutputTokens: 2048,
        abortSignal: request.signal,
      },
    });
  } catch (err) {
    console.error("Gemini request failed", err);
    const { message, status } = friendlyError(err);
    return jsonError(message, status);
  }

  const encoder = new TextEncoder();
  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        for await (const chunk of stream) {
          const text = chunk.text;
          if (text) {
            sent = true;
            controller.enqueue(encoder.encode(text));
          }
        }
        if (!sent) controller.enqueue(encoder.encode("I couldn't answer that one. Try asking it a different way."));
      } catch (err) {
        if (!request.signal.aborted) {
          console.error("Gemini stream failed", err);
          controller.enqueue(encoder.encode(`\n\n${friendlyError(err).message}`));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body$, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
