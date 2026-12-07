// Quick terminal check of the local AI stack.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const base = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
const ok = (b, m) => console.log(`${b ? "✓" : "✗"} ${m}`);
try {
  const r = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(2500) });
  const j = await r.json();
  ok(true, `Ollama running at ${base}`);
  ok(j.models?.length > 0, `Models: ${(j.models || []).map((m) => m.name).join(", ") || "none — run: ollama pull qwen3:8b"}`);
} catch { ok(false, "Ollama not running — run: brew services start ollama"); }
const w = spawnSync(process.env.WHISPER_CPP_PATH || "whisper-cli", ["--help"]);
ok(!w.error, "whisper-cli " + (w.error ? "missing — run: brew install whisper-cpp" : "found"));
const f = spawnSync(process.env.FFMPEG_PATH || "ffmpeg", ["-version"]);
ok(!f.error, "ffmpeg " + (f.error ? "missing — run: brew install ffmpeg" : "found"));
const mp = process.env.WHISPER_MODEL_PATH || "./models/ggml-base.en.bin";
ok(existsSync(mp), `Whisper model ${mp} ${existsSync(mp) ? "found" : "missing — run: npm run setup:whisper"}`);
