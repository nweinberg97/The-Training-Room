import "server-only";
import { spawn } from "node:child_process";
import { mkdir, rm, stat, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";

const WHISPER = () => process.env.WHISPER_CPP_PATH || "whisper-cli";
const MODEL = () => path.resolve(process.env.WHISPER_MODEL_PATH || "./models/ggml-base.en.bin");
const FFMPEG = () => process.env.FFMPEG_PATH || "ffmpeg";

function run(cmd: string, args: string[], timeoutMs = 120_000): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    let stdout = "", stderr = "";
    let p;
    try {
      // No shell: arguments are passed directly, never interpolated.
      p = spawn(cmd, args, { shell: false, timeout: timeoutMs });
    } catch {
      return resolve({ code: -1, stdout, stderr: "spawn failed" });
    }
    p.stdout.on("data", (d) => (stdout += d));
    p.stderr.on("data", (d) => (stderr += d));
    p.on("error", () => resolve({ code: -1, stdout, stderr }));
    p.on("close", (code) => resolve({ code: code ?? -1, stdout, stderr }));
  });
}

async function exists(p: string) { try { await stat(p); return true; } catch { return false; } }

export async function whisperHealth() {
  const [bin, ff, model] = await Promise.all([
    run(WHISPER(), ["--help"], 5000),
    run(FFMPEG(), ["-version"], 5000),
    exists(MODEL()),
  ]);
  return {
    binary: bin.code === 0 || /usage/i.test(bin.stdout + bin.stderr),
    ffmpeg: ff.code === 0,
    model,
    modelPath: path.basename(MODEL()),
  };
}

const TMP = path.join(tmpdir(), "training-room-audio");

/** Transcribe locally. Temp files are deleted whether it succeeds or fails; the client keeps the original until the user discards it. */
export async function transcribe(audio: Buffer, ext: string): Promise<string> {
  await mkdir(TMP, { recursive: true, mode: 0o700 });
  const id = randomUUID();
  const src = path.join(TMP, `${id}.${ext.replace(/[^a-z0-9]/gi, "").slice(0, 5) || "webm"}`);
  const wav = path.join(TMP, `${id}.wav`);
  const outBase = path.join(TMP, id);
  try {
    await writeFile(src, audio, { mode: 0o600 });
    const conv = await run(FFMPEG(), ["-hide_banner", "-loglevel", "error", "-y", "-i", src, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav]);
    if (conv.code !== 0) throw new Error("convert_failed");
    const r = await run(WHISPER(), ["-m", MODEL(), "-f", wav, "-nt", "-np", "-otxt", "-of", outBase, "-l", "en"], 300_000);
    if (r.code !== 0) throw new Error("whisper_failed");
    let text = "";
    try { text = await readFile(`${outBase}.txt`, "utf8"); } catch { text = r.stdout; }
    return text.replace(/\[(BLANK_AUDIO|MUSIC|NOISE)[^\]]*\]/gi, "").replace(/\s+/g, " ").trim();
  } finally {
    await Promise.all([src, wav, `${outBase}.txt`].map((f) => rm(f, { force: true })));
  }
}
