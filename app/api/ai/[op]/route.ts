import { zodToJsonSchema } from "zod-to-json-schema";
import { OPS, type OpName } from "@/lib/ai/prompts";
import { extractJson, LocalAIError, provider, resolveModel } from "@/lib/ai/provider";
import { json, sameOrigin } from "@/lib/ai/guard";
import { screenText } from "@/lib/safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Nothing here logs prompt or transcript content.
export async function POST(req: Request, ctx: { params: Promise<{ op: string }> }) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  const { op } = await ctx.params;
  if (!(op in OPS)) return json({ error: "unknown_operation" }, 404);
  const def = OPS[op as OpName] as (typeof OPS)[OpName];

  let raw: { model?: string; input?: unknown };
  try { raw = await req.json(); } catch { return json({ error: "bad_request" }, 400); }

  const parsed = def.input.safeParse(raw.input);
  if (!parsed.success) return json({ error: "bad_request", detail: parsed.error.issues.slice(0, 3) }, 400);
  const input = parsed.data as never;

  if (screenText(def.screen(input)) === "crisis") return json({ safety: "crisis" });

  try {
    const p = provider();
    const model = await resolveModel(typeof raw.model === "string" ? raw.model : undefined);
    const { system, user } = def.build(input);
    const messages = [{ role: "system" as const, content: system }, { role: "user" as const, content: user }];

    if ("stream" in def && def.stream) {
      const stream = await p.chatStream({ model, messages, temperature: def.temperature, maxTokens: def.maxTokens });
      return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Model": model } });
    }

    const schema = "schema" in def ? def.schema : undefined;
    if (!schema) {
      const text = await p.chat({ model, messages, temperature: def.temperature, maxTokens: def.maxTokens });
      return json({ data: text, model });
    }

    const format = zodToJsonSchema(schema, { $refStrategy: "none" }) as object;
    let text = await p.chat({ model, messages, temperature: def.temperature, maxTokens: def.maxTokens, json: format });
    let result = tryParse(schema, text);
    if (!result.ok) {
      // one repair attempt
      text = await p.chat({
        model,
        messages: [
          ...messages,
          { role: "assistant", content: text.slice(0, 4000) },
          { role: "user", content: `That response was not valid. Problem: ${result.error}. Return ONLY the corrected JSON object.` },
        ],
        temperature: 0.1,
        maxTokens: def.maxTokens,
        json: format,
      });
      result = tryParse(schema, text);
    }
    if (!result.ok) return json({ error: "invalid_output", message: "Your corner couldn't complete that response. Your input is saved." }, 502);

    const data = result.data as { scope?: string };
    if (data?.scope === "crisis") return json({ safety: "crisis" });
    return json({ data, model });
  } catch (e) {
    if (e instanceof LocalAIError) return json({ error: e.code, message: e.message }, e.code === "unavailable" ? 503 : 502);
    return json({ error: "failed", message: "Something went wrong with the local model." }, 500);
  }
}

function tryParse(schema: import("zod").ZodTypeAny, text: string): { ok: true; data: unknown } | { ok: false; error: string } {
  try {
    const obj = extractJson(text);
    const r = schema.safeParse(obj);
    if (r.success) return { ok: true, data: r.data };
    return { ok: false, error: r.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  } catch {
    return { ok: false, error: "not JSON" };
  }
}
