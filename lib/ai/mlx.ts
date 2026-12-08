import "server-only";
import { LocalAIError, loopback, netError, stripThink, thinkFilter, type ChatOpts, type LocalLLMProvider, type LocalModel } from "./common";

/**
 * Apple MLX (open source) via `mlx_lm.server`, which serves an OpenAI-style
 * HTTP API on loopback. Start it with:
 *   mlx_lm.server --model mlx-community/gemma-4-E4B-it-qat-4bit --host 127.0.0.1 --port 8080
 */
const base = () => loopback(process.env.MLX_BASE_URL, "http://127.0.0.1:8080");
const DEFAULT = () => process.env.MLX_MODEL || "mlx-community/gemma-4-E4B-it-qat-4bit";

async function post(o: ChatOpts, stream: boolean) {
  let res: Response;
  try {
    res = await fetch(`${base()}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Some models (Qwen3, Gemma 4 with <|think|>) can think first; ask the chat template to answer directly.
      body: JSON.stringify({ model: o.model, messages: o.messages, temperature: o.temperature, max_tokens: o.maxTokens, stream, chat_template_kwargs: { enable_thinking: false } }),
      signal: AbortSignal.timeout(o.timeoutMs ?? 240_000),
    });
  } catch (e) {
    throw netError(e, "The MLX server");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (/memory|metal|resource/i.test(t)) throw new LocalAIError("memory", "Not enough memory for this model. Try a smaller one.");
    if (res.status === 404) throw new LocalAIError("model_missing", "The MLX server couldn't load that model.");
    throw new LocalAIError("failed", `Local model error (${res.status}).`);
  }
  return res;
}

export const mlx: LocalLLMProvider = {
  id: "mlx",
  label: "Apple MLX",
  endpoint: base,
  defaultModel: DEFAULT,

  async listModels(timeoutMs = 2500): Promise<LocalModel[]> {
    let res: Response;
    try {
      res = await fetch(`${base()}/v1/models`, { signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
    } catch (e) {
      throw netError(e, "The MLX server");
    }
    // Older mlx_lm.server builds have no /v1/models: the server is up, so offer the configured model.
    if (res.status === 404) return [{ name: DEFAULT(), family: "mlx" }];
    if (!res.ok) throw new LocalAIError("unavailable", `MLX server responded ${res.status}`);
    const data = (await res.json().catch(() => ({}))) as { data?: { id: string }[] };
    const models = (data.data ?? []).map((m) => ({ name: m.id, family: "mlx" }));
    // Prefer chat models; hide speech models that share the Hugging Face cache.
    const chat = models.filter((m) => !/whisper/i.test(m.name));
    return chat.length ? chat : [{ name: DEFAULT(), family: "mlx" }];
  },

  async chat(o) {
    const res = await post(o, false);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return stripThink(data.choices?.[0]?.message?.content ?? "");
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
          const l = line.trim();
          if (!l.startsWith("data:")) continue;
          const payload = l.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const j = JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] };
            const piece = filter(j.choices?.[0]?.delta?.content ?? "");
            if (piece) controller.enqueue(enc.encode(piece));
          } catch { /* partial */ }
        }
      },
      cancel() { reader.cancel().catch(() => {}); },
    });
  },
};
