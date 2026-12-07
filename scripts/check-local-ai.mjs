// Quick terminal check of the local AI stack.
import { spawnSync } from "node:child_process";
const ok = (b, m) => console.log(`${b ? "✓" : "✗"} ${m}`);
const backend = (process.env.AI_BACKEND || "mlx").toLowerCase();
if (backend === "mlx") {
  const base = process.env.MLX_BASE_URL || "http://127.0.0.1:8080";
  try {
    const r = await fetch(`${base}/v1/models`, { signal: AbortSignal.timeout(2500) });
    const j = await r.json().catch(() => ({}));
    ok(true, `MLX server running at ${base}`);
    ok(true, `Cached models: ${(j.data || []).map((m) => m.id).join(", ") || "(none listed)"}`);
  } catch { ok(false, "MLX server not running. Run: npm run ai"); }
} else {
  const base = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
  try { const j = await (await fetch(`${base}/api/tags`)).json(); ok(true, `Ollama: ${(j.models || []).map((m) => m.name).join(", ")}`); }
  catch { ok(false, "Ollama not running"); }
}
const tb = (process.env.TRANSCRIBE_BACKEND || "mlx").toLowerCase();
const w = spawnSync(tb === "mlx" ? "mlx_whisper" : "whisper-cli", ["--help"]);
ok(!w.error, `${tb === "mlx" ? "mlx_whisper" : "whisper-cli"} ${w.error ? "missing" : "found"}`);
const f = spawnSync(process.env.FFMPEG_PATH || "ffmpeg", ["-version"]);
ok(!f.error, "ffmpeg " + (f.error ? "missing: brew install ffmpeg" : "found"));
