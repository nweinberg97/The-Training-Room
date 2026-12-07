"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRecorder, transcribeBlob } from "@/components/Recorder";

/**
 * One voice hook for the whole app.
 *  - "local":   record → this Mac's MLX Whisper (private, preferred)
 *  - "browser": the browser's own dictation (Safari/Chrome). Used only when local
 *               transcription isn't installed; the UI says so, since browsers may
 *               process speech on Apple's or Google's servers.
 *  - "none":    no voice available; typing still works.
 */
export type VoiceMode = "checking" | "local" | "browser" | "none";

type SR = {
  continuous: boolean; interimResults: boolean; lang: string;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function browserSR(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

let cachedMode: VoiceMode | null = null;
async function detect(): Promise<VoiceMode> {
  if (cachedMode) return cachedMode;
  try {
    const h = (await (await fetch("/api/health", { cache: "no-store" })).json()) as { voice?: { binary: boolean; ffmpeg: boolean; model: boolean } };
    if (h.voice?.binary && h.voice.ffmpeg && h.voice.model && typeof MediaRecorder !== "undefined") return (cachedMode = "local");
  } catch { /* server unreachable */ }
  return (cachedMode = browserSR() ? "browser" : "none");
}

export function useVoice(maxSeconds = 300) {
  const rec = useRecorder(maxSeconds);
  const [mode, setMode] = useState<VoiceMode>("checking");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [failedBlob, setFailedBlob] = useState<Blob | null>(null);
  const sr = useRef<SR | null>(null);
  const finalText = useRef("");
  const deliver = useRef<((t: string) => void) | null>(null);
  const t0 = useRef(0);
  const [secs, setSecs] = useState(0);

  useEffect(() => { detect().then(setMode); }, []);
  useEffect(() => {
    if (!(listening && mode === "browser")) return;
    const i = setInterval(() => setSecs(Math.round((Date.now() - t0.current) / 1000)), 500);
    return () => clearInterval(i);
  }, [listening, mode]);

  const transcribe = useCallback(async (b: Blob) => {
    setBusy(true); setError(null);
    try {
      const t = await transcribeBlob(b);
      setFailedBlob(null);
      deliver.current?.(t);
    } catch (e) {
      setFailedBlob(b);
      setError((e as Error).message);
    } finally { setBusy(false); }
  }, []);

  /** Start listening. `onText` receives the finished transcript. */
  const start = useCallback(async (onText: (t: string) => void) => {
    setError(null); setInterim(""); deliver.current = onText;
    const m = mode === "checking" ? await detect() : mode;
    if (m === "local") {
      const ok = await rec.start();
      if (ok) setListening(true);
      return ok;
    }
    if (m === "browser") {
      const C = browserSR()!;
      const r = new C();
      r.continuous = true; r.interimResults = true; r.lang = "en-US";
      finalText.current = "";
      r.onresult = (e) => {
        let live = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) finalText.current = `${finalText.current} ${res[0].transcript}`.trim();
          else live += res[0].transcript;
        }
        setInterim(`${finalText.current} ${live}`.trim());
      };
      r.onerror = (e) => {
        setError(e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Microphone access was blocked. Allow it in your browser settings, or type instead."
          : e.error === "no-speech" ? "Didn't catch anything. Try again closer to the mic." : "Dictation stopped. You can type instead.");
      };
      r.onend = () => {
        setListening(false);
        const t = finalText.current.trim() || "";
        if (t) deliver.current?.(t);
        setInterim("");
      };
      sr.current = r;
      try { r.start(); t0.current = Date.now(); setSecs(0); setListening(true); return true; }
      catch { setError("Dictation couldn't start. Type instead."); return false; }
    }
    setError("Voice isn't available in this browser. Type instead, or install local voice in Settings → Local AI.");
    return false;
  }, [mode, rec]);

  const stop = useCallback(async () => {
    if (mode === "browser") { sr.current?.stop(); return; }
    setListening(false);
    const b = await rec.stop();
    if (b) await transcribe(b);
  }, [mode, rec, transcribe]);

  const cancel = useCallback(() => {
    deliver.current = null;
    if (mode === "browser") { sr.current?.abort(); setListening(false); setInterim(""); return; }
    rec.cancel(); setListening(false);
  }, [mode, rec]);

  // Auto-stop at the recording limit (local mode)
  useEffect(() => {
    rec.onAutoStop.current = (b) => { setListening(false); void transcribe(b); };
  });

  return {
    mode, listening, busy, interim, failedBlob,
    error: error ?? rec.error,
    seconds: mode === "browser" ? secs : rec.seconds,
    level: rec.level, paused: rec.phase === "paused",
    pause: rec.pause, resume: rec.resume,
    start, stop, cancel,
    retry: () => failedBlob && transcribe(failedBlob),
    discardFailed: () => { setFailedBlob(null); setError(null); },
    note: mode === "local" ? "Transcribed privately on this Mac (MLX Whisper)."
      : mode === "browser" ? "Using your browser's dictation (may use Apple or Google speech services). Install local voice in Settings for fully private transcription."
      : mode === "none" ? "Voice isn't available here. Type instead." : "",
  };
}
