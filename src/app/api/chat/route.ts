import { ApiError, GoogleGenAI } from "@google/genai";
import { parseChatRequest, toGeminiContents } from "@/lib/chat";
import { buildSystemPrompt } from "@/lib/coachPrompt";

const DEFAULT_MODEL = "gemini-3.8-flash";
/** Tried in order when the main model is overloaded, out of free quota or unavailable. */
const DEFAULT_FALLBACKS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
/** How long to wait for a model to start replying before trying the next one. */
const ATTEMPT_TIMEOUT_MS = 20_000;

function modelChain(): string[] {
  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const configured = process.env.GEMINI_FALLBACK_MODELS;
  const fallbacks =
    configured === undefined ? DEFAULT_FALLBACKS : configured.split(",").map((m) => m.trim()).filter(Boolean);
  return [...new Set([primary, ...fallbacks])];
}

/** Overload, quota, outage, retired model or a slow start: another model may still answer. */
function shouldTryNextModel(err: unknown, attempt: AbortSignal): boolean {
  if (attempt.aborted) return true;
  return err instanceof ApiError && [404, 429, 500, 503, 504].includes(err.status);
}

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
  if (status === 503) return { message: "The free AI is very busy right now. Try again in a minute.", status: 503 };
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
  const contents = toGeminiContents(messages);
  const systemInstruction = buildSystemPrompt(profile, day);
  const models = modelChain();

  let stream: AsyncGenerator<{ text?: string }> | undefined;
  let lastError: unknown;
  for (const [i, model] of models.entries()) {
    const isLast = i === models.length - 1;
    // Abort when the visitor leaves, or when a busy model is slow to start replying.
    const controller = new AbortController();
    const onLeave = () => controller.abort();
    request.signal.addEventListener("abort", onLeave);
    const timer = isLast ? undefined : setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
    try {
      stream = await ai.models.generateContentStream({
        model,
        contents,
        config: { systemInstruction, temperature: 0.7, maxOutputTokens: 2048, abortSignal: controller.signal },
      });
      break;
    } catch (err) {
      lastError = err;
      request.signal.removeEventListener("abort", onLeave);
      if (request.signal.aborted) return new Response(null, { status: 499 });
      console.error(`Gemini request to ${model} failed`, err);
      if (!shouldTryNextModel(err, controller.signal)) break;
    } finally {
      clearTimeout(timer);
    }
  }
  if (!stream) {
    const { message, status } = friendlyError(lastError);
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
