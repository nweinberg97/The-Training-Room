import "server-only";

/**
 * Local inference only. The base URL is pinned to loopback: a remote host is
 * refused even if someone sets OLLAMA_BASE_URL to one.
 */
export function ollamaBase(): string {
  const raw = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
  try {
    const u = new URL(raw);
    if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(u.hostname)) throw new Error("non-local");
    return u.origin;
  } catch {
    return "http://127.0.0.1:11434";
  }
}

export type LocalModel = { name: string; size: number; parameterSize?: string; family?: string };

export class LocalAIError extends Error {
  constructor(public code: "unavailable" | "model_missing" | "timeout" | "memory" | "invalid_output" | "failed", message: string) {
    super(message);
  }
}

export async function listModels(timeoutMs = 2500): Promise<LocalModel[]> {
  const res = await fetch(`${ollamaBase()}/api/tags`, { signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
  if (!res.ok) throw new LocalAIError("unavailable", `Ollama responded ${res.status}`);
  const data = (await res.json()) as { models?: { name: string; size: number; details?: { parameter_size?: string; family?: string } }[] };
  return (data.models ?? []).map((m) => ({ name: m.name, size: m.size, parameterSize: m.details?.parameter_size, family: m.details?.family }));
}

export async function resolveModel(requested?: string): Promise<string> {
  let models: LocalModel[];
  try {
    models = await listModels();
  } catch (e) {
    if (e instanceof LocalAIError) throw e;
    throw new LocalAIError("unavailable", "Ollama isn't running.");
  }
  if (!models.length) throw new LocalAIError("model_missing", "No local models are installed.");
  const want = requested || process.env.OLLAMA_MODEL || "qwen3:8b";
  const hit = models.find((m) => m.name === want) ?? models.find((m) => m.name.split(":")[0] === want.split(":")[0]);
  if (hit) return hit.name;
  if (requested) throw new LocalAIError("model_missing", `Model "${requested}" isn't installed.`);
  // Fall back only to another LOCAL model the user already has.
  return models[0].name;
}

type ChatMsg = { role: "system" | "user" | "assistant"; content: string };
type ChatOpts = { model: string; messages: ChatMsg[]; temperature: number; maxTokens: number; json?: object | "json"; timeoutMs?: number };

function body(o: ChatOpts, stream: boolean) {
  return JSON.stringify({
    model: o.model,
    messages: o.messages,
    stream,
    think: false, // reasoning models (qwen3) – answer directly
    keep_alive: "15m",
    ...(o.json ? { format: o.json } : {}),
    options: { temperature: o.temperature, num_predict: o.maxTokens, num_ctx: 8192 },
  });
}

async function post(o: ChatOpts, stream: boolean) {
  let res: Response;
  try {
    res = await fetch(`${ollamaBase()}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body(o, stream),
      signal: AbortSignal.timeout(o.timeoutMs ?? 180_000),
    });
  } catch (e) {
    const name = (e as Error).name;
    if (name === "TimeoutError" || name === "AbortError") throw new LocalAIError("timeout", "The local model took too long.");
    throw new LocalAIError("unavailable", "Ollama isn't running.");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (/memory|out of memory|requires more system memory/i.test(t)) throw new LocalAIError("memory", "Not enough memory to load this model. Try a smaller one.");
    if (res.status === 404) throw new LocalAIError("model_missing", "That model isn't installed.");
    throw new LocalAIError("failed", `Local model error (${res.status}).`);
  }
  return res;
}

export const stripThink = (s: string) => s.replace(/<think>[\s\S]*?<\/think>/g, "").trim();

export async function chat(o: ChatOpts): Promise<string> {
  const res = await post(o, false);
  const data = (await res.json()) as { message?: { content?: string } };
  return stripThink(data.message?.content ?? "");
}

/** Streams plain text tokens from Ollama's NDJSON stream. */
export async function chatStream(o: ChatOpts): Promise<ReadableStream<Uint8Array>> {
  const res = await post(o, true);
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let buf = "";
  let inThink = false;
  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) { controller.close(); return; }
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const j = JSON.parse(line) as { message?: { content?: string } };
          let piece = j.message?.content ?? "";
          if (piece.includes("<think>")) { inThink = true; piece = piece.split("<think>")[0]; }
          if (inThink) {
            if (piece.includes("</think>")) { inThink = false; piece = piece.split("</think>").pop() ?? ""; } else continue;
          }
          if (piece) controller.enqueue(enc.encode(piece));
        } catch { /* partial line */ }
      }
    },
    cancel() { reader.cancel().catch(() => {}); },
  });
}

/** Pull the first JSON object out of a model response, tolerating fences and preambles. */
export function extractJson(text: string): unknown {
  const t = stripThink(text).replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  try { return JSON.parse(t); } catch { /* fallthrough */ }
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start >= 0 && end > start) return JSON.parse(t.slice(start, end + 1));
  throw new Error("no json");
}
