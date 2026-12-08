import "server-only";
import { LocalAIError, loopback, netError, stripThink, thinkFilter, type ChatOpts, type LocalLLMProvider, type LocalModel } from "./common";

/** Ollama, kept as an alternative backend (AI_BACKEND=ollama). Loopback only. */
const base = () => loopback(process.env.OLLAMA_BASE_URL, "http://127.0.0.1:11434");

async function post(o: ChatOpts, stream: boolean) {
  let res: Response;
  try {
    res = await fetch(`${base()}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: o.model, messages: o.messages, stream, think: false, keep_alive: "15m",
        ...(o.json ? { format: o.json } : {}),
        options: { temperature: o.temperature, num_predict: o.maxTokens, num_ctx: 8192 },
      }),
      signal: AbortSignal.timeout(o.timeoutMs ?? 180_000),
    });
  } catch (e) {
    throw netError(e, "Ollama");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (/memory/i.test(t)) throw new LocalAIError("memory", "Not enough memory to load this model. Try a smaller one.");
    if (res.status === 404) throw new LocalAIError("model_missing", "That model isn't installed.");
    throw new LocalAIError("failed", `Local model error (${res.status}).`);
  }
  return res;
}

export const ollama: LocalLLMProvider = {
  id: "ollama",
  label: "Ollama",
  endpoint: base,
  defaultModel: () => process.env.OLLAMA_MODEL || "gemma4:12b",

  async listModels(timeoutMs = 2500): Promise<LocalModel[]> {
    let res: Response;
    try {
      res = await fetch(`${base()}/api/tags`, { signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
    } catch (e) {
      throw netError(e, "Ollama");
    }
    if (!res.ok) throw new LocalAIError("unavailable", `Ollama responded ${res.status}`);
    const data = (await res.json()) as { models?: { name: string; size: number; details?: { parameter_size?: string; family?: string } }[] };
    return (data.models ?? []).map((m) => ({ name: m.name, size: m.size, parameterSize: m.details?.parameter_size, family: m.details?.family }));
  },

  async chat(o) {
    const res = await post(o, false);
    const data = (await res.json()) as { message?: { content?: string } };
    return stripThink(data.message?.content ?? "");
  },

  async chatStream(o) {
    const res = await post(o, true);
    const reader = res.body!.getReader();
    const dec = new TextDecoder();
    const enc = new TextEncoder();
    const filter = thinkFilter();
    let buf = "";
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
            const piece = filter((JSON.parse(line) as { message?: { content?: string } }).message?.content ?? "");
            if (piece) controller.enqueue(enc.encode(piece));
          } catch { /* partial */ }
        }
      },
      cancel() { reader.cancel().catch(() => {}); },
    });
  },
};
