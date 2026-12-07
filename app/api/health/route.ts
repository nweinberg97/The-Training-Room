import { json, sameOrigin } from "@/lib/ai/guard";
import { provider } from "@/lib/ai/provider";
import { whisperHealth } from "@/lib/ai/whisper";
import type { LocalModel } from "@/lib/ai/common";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  const p = provider();
  const [ai, voice] = await Promise.all([
    p.listModels().then((models) => ({ running: true, models })).catch(() => ({ running: false, models: [] as LocalModel[] })),
    whisperHealth(),
  ]);
  return json({
    checkedAt: new Date().toISOString(),
    ai: { ...ai, backend: p.id, label: p.label, endpoint: p.endpoint(), defaultModel: p.defaultModel() },
    voice,
    node: process.version,
  });
}
