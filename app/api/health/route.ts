import { json, sameOrigin } from "@/lib/ai/guard";
import { listModels, ollamaBase } from "@/lib/ai/ollama";
import { whisperHealth } from "@/lib/ai/whisper";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  const [ollama, whisper] = await Promise.all([
    listModels()
      .then((models) => ({ running: true, models }))
      .catch(() => ({ running: false, models: [] as Awaited<ReturnType<typeof listModels>> })),
    whisperHealth(),
  ]);
  return json({
    checkedAt: new Date().toISOString(),
    ollama: { ...ollama, endpoint: ollamaBase(), defaultModel: process.env.OLLAMA_MODEL || "qwen3:8b" },
    whisper,
    node: process.version,
  });
}
