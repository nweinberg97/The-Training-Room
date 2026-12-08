"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { transcribeBlob } from "@/components/Recorder";

/**
 * One voice engine for the whole app. You talk; words appear as you speak; stop when done.
 *  - "local":   this Mac's MLX Whisper. Audio is cut into short segments that are
 *               transcribed while you keep talking, so the transcript builds live. Private.
 *  - "browser": the browser's own dictation (Safari/Chrome), used only when local voice
 *               isn't installed. The UI says so: browsers may use Apple's or Google's servers.
 *  - "none":    no voice here; typing still works.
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

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const m of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]) if (MediaRecorder.isTypeSupported(m)) return m;
  return "";
}

const SEGMENT_MS = 6000;

export function useVoice(maxSeconds = 300) {
  const [mode, setMode] = useState<VoiceMode>("checking");
  const [listening, setListening] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [finalText, setFinalText] = useState("");
  const [interim, setInterim] = useState("");
  const [level, setLevel] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const done = useRef<((t: string) => void) | null>(null);
  const cancelled = useRef(false);
  const stream = useRef<MediaStream | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const segTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const text = useRef("");
  const ctx = useRef<AudioContext | null>(null);
  const raf = useRef(0);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const sr = useRef<SR | null>(null);
  const active = useRef(false);

  useEffect(() => { detect().then(setMode); }, []);

  const teardown = useCallback(() => {
    active.current = false;
    if (segTimer.current) clearTimeout(segTimer.current);
    if (tick.current) clearInterval(tick.current);
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    ctx.current?.close().catch(() => {});
    stream.current = null; ctx.current = null; rec.current = null;
    setLevel(0);
  }, []);
  useEffect(() => () => { cancelled.current = true; teardown(); sr.current?.abort(); }, [teardown]);

  const append = (t: string) => {
    const clean = t.trim();
    if (!clean) return;
    text.current = `${text.current} ${clean}`.trim();
    setFinalText(text.current);
  };

  /** Record one segment, then (if still listening) start the next on the same stream. */
  const segment = useCallback(() => {
    if (!stream.current || !active.current) return;
    const mime = pickMime();
    const r = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = () => {
      const blob = new Blob(chunks, { type: r.mimeType || mime || "audio/webm" });
      if (blob.size > 2000 && !cancelled.current) {
        queue.current = queue.current.then(async () => {
          try { append(await transcribeBlob(blob)); }
          catch { /* a silent or failed segment is skipped; the rest still transcribes */ }
        });
      }
      if (active.current) segment();
    };
    rec.current = r;
    r.start();
    segTimer.current = setTimeout(() => r.state !== "inactive" && r.stop(), SEGMENT_MS);
  }, []);

  const start = useCallback(async (onDone: (t: string) => void, initial = "") => {
    setError(null); setInterim(""); cancelled.current = false;
    text.current = initial.trim(); setFinalText(text.current);
    done.current = onDone;
    const m = mode === "checking" ? await detect() : mode;
    setMode(m);

    if (m === "local") {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        stream.current = s;
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx.current = new AC();
        const an = ctx.current.createAnalyser(); an.fftSize = 512;
        ctx.current.createMediaStreamSource(s).connect(an);
        const data = new Uint8Array(an.frequencyBinCount);
        const loop = () => {
          an.getByteTimeDomainData(data);
          let sum = 0; for (const v of data) sum += ((v - 128) / 128) ** 2;
          setLevel(Math.min(1, Math.sqrt(sum / data.length) * 4));
          raf.current = requestAnimationFrame(loop);
        };
        loop();
        active.current = true;
        setSeconds(0);
        const t0 = Date.now();
        tick.current = setInterval(() => {
          const sec = Math.round((Date.now() - t0) / 1000);
          setSeconds(sec);
          if (sec >= maxSeconds) void stopRef.current();
        }, 500);
        segment();
        setListening(true);
        return true;
      } catch (e) {
        teardown();
        setError((e as Error).name === "NotAllowedError" ? "Microphone access was blocked. Allow it in your browser settings, or type instead." : "We couldn't start the microphone. Type instead.");
        return false;
      }
    }

    if (m === "browser") {
      const C = browserSR()!;
      const r = new C();
      r.continuous = true; r.interimResults = true; r.lang = "en-US";
      r.onresult = (e) => {
        let live = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) append(res[0].transcript); else live += res[0].transcript;
        }
        setInterim(live);
      };
      r.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        setError(e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Microphone access was blocked. Allow it in your browser settings, or type instead."
          : "Dictation stopped. You can keep going or type instead.");
      };
      // Browsers end dictation after a pause; keep listening until the member taps stop.
      r.onend = () => {
        if (active.current) { try { r.start(); return; } catch { /* fall through */ } }
        setInterim("");
        setListening(false); setFinishing(false);
        if (!cancelled.current) done.current?.(text.current);
      };
      sr.current = r;
      try {
        r.start(); active.current = true;
        const t0 = Date.now(); setSeconds(0);
        tick.current = setInterval(() => setSeconds(Math.round((Date.now() - t0) / 1000)), 500);
        setListening(true);
        return true;
      } catch { setError("Dictation couldn't start. Type instead."); return false; }
    }
    setError("Voice isn't available in this browser. Type instead, or set up local voice in Settings → Local AI.");
    return false;
  }, [mode, maxSeconds, segment, teardown]);

  const stop = useCallback(async () => {
    if (!active.current) return;
    setFinishing(true);
    if (mode === "browser") {
      active.current = false;
      if (tick.current) clearInterval(tick.current);
      sr.current?.stop();
      return;
    }
    active.current = false;
    if (segTimer.current) clearTimeout(segTimer.current);
    const r = rec.current;
    await new Promise<void>((res) => {
      if (!r || r.state === "inactive") return res();
      const prev = r.onstop;
      r.onstop = (ev) => { prev?.call(r, ev); res(); };
      r.stop();
    });
    teardown();
    await queue.current;
    setListening(false); setFinishing(false);
    if (!cancelled.current) done.current?.(text.current);
  }, [mode, teardown]);
  const stopRef = useRef(stop);
  useEffect(() => { stopRef.current = stop; }, [stop]);

  const cancel = useCallback(() => {
    cancelled.current = true; active.current = false;
    if (mode === "browser") sr.current?.abort();
    else { if (rec.current && rec.current.state !== "inactive") rec.current.stop(); teardown(); }
    if (tick.current) clearInterval(tick.current);
    setListening(false); setFinishing(false); setInterim(""); text.current = ""; setFinalText("");
  }, [mode, teardown]);

  return {
    mode, listening, finishing, level, seconds, error,
    transcript: `${finalText}${interim ? ` ${interim}` : ""}`.trim(),
    start, stop, cancel,
    busy: finishing,
    note: mode === "local" ? "Transcribed privately on this Mac (MLX Whisper)."
      : mode === "browser" ? "Using your browser's dictation (may use Apple or Google speech services). Set up local voice in Settings for fully private transcription."
      : mode === "none" ? "Voice isn't available here. Type instead." : "",
  };
}
