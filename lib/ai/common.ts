import "server-only";

export type LocalModel = { name: string; size?: number; parameterSize?: string; family?: string };

export class LocalAIError extends Error {
  constructor(public code: "unavailable" | "model_missing" | "timeout" | "memory" | "invalid_output" | "failed", message: string) {
    super(message);
  }
}

export type ChatMsg = { role: "system" | "user" | "assistant"; content: string };
export type ChatOpts = { model: string; messages: ChatMsg[]; temperature: number; maxTokens: number; json?: object | "json"; timeoutMs?: number };

export interface LocalLLMProvider {
  id: "mlx" | "ollama";
  label: string;
  endpoint(): string;
  listModels(timeoutMs?: number): Promise<LocalModel[]>;
  defaultModel(): string;
  chat(o: ChatOpts): Promise<string>;
  chatStream(o: ChatOpts): Promise<ReadableStream<Uint8Array>>;
}

/** Only loopback hosts are ever accepted, whatever the env var says. */
export function loopback(raw: string | undefined, fallback: string): string {
  try {
    const u = new URL(raw || fallback);
    if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(u.hostname)) throw new Error("non-local");
    return u.origin;
  } catch {
    return new URL(fallback).origin;
  }
}

export const stripThink = (s: string) => s.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^[\s\S]*?<\/think>/, "").trim();

/** Removes <think>…</think> spans from a token stream. */
export function thinkFilter() {
  let inThink = false;
  return (piece: string) => {
    let out = "";
    let rest = piece;
    while (rest) {
      if (inThink) {
        const i = rest.indexOf("</think>");
        if (i < 0) return out;
        inThink = false;
        rest = rest.slice(i + 8);
      } else {
        const i = rest.indexOf("<think>");
        if (i < 0) { out += rest; break; }
        out += rest.slice(0, i);
        inThink = true;
        rest = rest.slice(i + 7);
      }
    }
    return out;
  };
}

export function netError(e: unknown, what: string): LocalAIError {
  const name = (e as Error).name;
  if (name === "TimeoutError" || name === "AbortError") return new LocalAIError("timeout", "The local model took too long.");
  return new LocalAIError("unavailable", `${what} isn't running.`);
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
