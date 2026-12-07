import { json, sameOrigin } from "@/lib/ai/guard";
import { transcribe } from "@/lib/ai/whisper";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 40 * 1024 * 1024; // ~5+ minutes of compressed audio

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  let form: FormData;
  try { form = await req.formData(); } catch { return json({ error: "bad_request" }, 400); }
  const file = form.get("audio");
  if (!(file instanceof Blob)) return json({ error: "bad_request" }, 400);
  if (file.size === 0) return json({ error: "empty" }, 400);
  if (file.size > MAX_BYTES) return json({ error: "too_large", message: "That recording is too long." }, 413);
  if (!/^audio\//.test(file.type || "audio/")) return json({ error: "bad_type" }, 415);
  const ext = (file.type.split("/")[1] || "webm").split(";")[0];
  try {
    const text = await transcribe(Buffer.from(await file.arrayBuffer()), ext);
    if (!text) return json({ error: "empty_transcript", message: "We couldn't hear anything in that recording." }, 422);
    return json({ text });
  } catch {
    return json({ error: "transcription_failed", message: "We couldn't transcribe that recording. Your recording is still here." }, 502);
  }
}
