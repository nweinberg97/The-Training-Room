import "server-only";
import { spawn } from "node:child_process";
import { mkdir, rm, stat, writeFile, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";

/**
 * Local speech-to-text. Default: mlx-whisper (Apple's open-source MLX).
 * Alternative: whisper.cpp (TRANSCRIBE_BACKEND=whispercpp).
 * Audio is written to a private temp folder and deleted whatever happens.
 */
const BACKEND = () => ((process.env.TRANSCRIBE_BACKEND || "mlx").toLowerCase() === "whispercpp" ? "whispercpp" : "mlx");
const MLX_WHISPER = () => process.env.MLX_WHISPER_PATH || "mlx_whisper";
const MLX_WHISPER_MODEL = () => process.env.MLX_WHISPER_MODEL || "mlx-community/whisper-base.en-mlx";
const WHISPER_CPP = () => process.env.WHISPER_CPP_PATH || "whisper-cli";
const WHISPER_CPP_MODEL = () => path.resolve(process.env.WHISPER_MODEL_PATH || "./models/ggml-base.en.bin");
const FFMPEG = () => process.env.FFMPEG_PATH || "ffmpeg";

function run(cmd: string, args: string[], timeoutMs = 120_000): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    let stdout = "", stderr = "";
    let p;
    try {
      p = spawn(cmd, args, { shell: false, timeout: timeoutMs }); // no shell: args are never interpolated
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
  const backend = BACKEND();
  const ff = await run(FFMPEG(), ["-version"], 5000);
  if (backend === "mlx") {
    const bin = await run(MLX_WHISPER(), ["--help"], 15000);
    return {
      backend, label: "MLX Whisper",
      binary: bin.code === 0 || /usage/i.test(bin.stdout + bin.stderr),
      ffmpeg: ff.code === 0,
      model: true, // downloaded from Hugging Face on first use, then cached
      modelPath: MLX_WHISPER_MODEL(),
    };
  }
  const [bin, model] = await Promise.all([run(WHISPER_CPP(), ["--help"], 5000), exists(WHISPER_CPP_MODEL())]);
  return {
    backend, label: "Whisper.cpp",
    binary: bin.code === 0 || /usage/i.test(bin.stdout + bin.stderr),
    ffmpeg: ff.code === 0,
    model,
    modelPath: path.basename(WHISPER_CPP_MODEL()),
  };
}

const TMP = path.join(tmpdir(), "training-room-audio");
const clean = (t: string) => t.replace(/\[(BLANK_AUDIO|MUSIC|NOISE)[^\]]*\]/gi, "").replace(/\s+/g, " ").trim();

export async function transcribe(audio: Buffer, ext: string): Promise<string> {
  await mkdir(TMP, { recursive: true, mode: 0o700 });
  const id = randomUUID();
  const work = path.join(TMP, id);
  await mkdir(work, { mode: 0o700 });
  const src = path.join(work, `in.${ext.replace(/[^a-z0-9]/gi, "").slice(0, 5) || "webm"}`);
  const wav = path.join(work, "audio.wav");
  try {
    await writeFile(src, audio, { mode: 0o600 });
    const conv = await run(FFMPEG(), ["-hide_banner", "-loglevel", "error", "-y", "-i", src, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav]);
    if (conv.code !== 0) throw new Error("convert_failed");

    if (BACKEND() === "mlx") {
      const r = await run(MLX_WHISPER(), [wav, "--model", MLX_WHISPER_MODEL(), "--output-dir", work, "--output-format", "txt", "--language", "en", "--verbose", "False"], 300_000);
      if (r.code !== 0) throw new Error("mlx_whisper_failed");
      const txt = (await readdir(work)).find((f) => f.endsWith(".txt"));
      return clean(txt ? await readFile(path.join(work, txt), "utf8") : r.stdout);
    }

    const outBase = path.join(work, "out");
    const r = await run(WHISPER_CPP(), ["-m", WHISPER_CPP_MODEL(), "-f", wav, "-nt", "-np", "-otxt", "-of", outBase, "-l", "en"], 300_000);
    if (r.code !== 0) throw new Error("whisper_failed");
    let text = "";
    try { text = await readFile(`${outBase}.txt`, "utf8"); } catch { text = r.stdout; }
    return clean(text);
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}
