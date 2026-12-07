"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Pause, Play, Square, X } from "lucide-react";
import { cx } from "./ui";

type Phase = "idle" | "recording" | "paused";

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const m of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"]) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return "";
}

export function useRecorder(maxSeconds = 300) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef<number>(0);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const resolver = useRef<((b: Blob | null) => void) | null>(null);
  const ctx = useRef<AudioContext | null>(null);

  const cleanup = useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (tick.current) clearInterval(tick.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    ctx.current?.close().catch(() => {});
    stream.current = null; ctx.current = null;
    setLevel(0);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const start = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser can't record audio. Type instead.");
      return false;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      stream.current = s;
      const mime = pickMime();
      const r = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = () => {
        const blob = chunks.current.length ? new Blob(chunks.current, { type: r.mimeType || mime || "audio/webm" }) : null;
        cleanup();
        resolver.current?.(blob);
        resolver.current = null;
      };
      rec.current = r;
      r.start(1000);
      // level meter
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx.current = new AC();
      const an = ctx.current.createAnalyser();
      an.fftSize = 512;
      ctx.current.createMediaStreamSource(s).connect(an);
      const data = new Uint8Array(an.frequencyBinCount);
      const loop = () => {
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        setLevel(Math.min(1, Math.sqrt(sum / data.length) * 4));
        raf.current = requestAnimationFrame(loop);
      };
      loop();
      setSeconds(0);
      tick.current = setInterval(() => {
        if (rec.current?.state === "recording") setSeconds((x) => x + 1);
      }, 1000);
      setPhase("recording");
      return true;
    } catch (e) {
      cleanup();
      const name = (e as Error).name;
      setError(name === "NotAllowedError" ? "Microphone access was blocked. Allow it in your browser settings, or type instead." : "We couldn't start the microphone. Type instead.");
      return false;
    }
  }, [cleanup]);

  const stop = useCallback(() => new Promise<Blob | null>((res) => {
    if (!rec.current || rec.current.state === "inactive") return res(null);
    resolver.current = res;
    rec.current.stop();
    setPhase("idle");
  }), []);

  const cancel = useCallback(() => {
    resolver.current = () => {};
    if (rec.current && rec.current.state !== "inactive") rec.current.stop();
    chunks.current = [];
    setPhase("idle");
    setSeconds(0);
  }, []);

  const pause = useCallback(() => { rec.current?.pause(); setPhase("paused"); }, []);
  const resume = useCallback(() => { rec.current?.resume(); setPhase("recording"); }, []);

  useEffect(() => {
    if (phase === "recording" && seconds >= maxSeconds) void stop().then((b) => b && onAutoStop.current?.(b));
  }, [seconds, maxSeconds, phase, stop]);
  const onAutoStop = useRef<((b: Blob) => void) | null>(null);

  return { phase, seconds, level, error, start, stop, cancel, pause, resume, onAutoStop };
}

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function RecordButton({ onClick, size = "lg", label = "Start recording" }: { onClick: () => void; size?: "lg" | "sm"; label?: string }) {
  const big = size === "lg";
  return (
    <button onClick={onClick} aria-label={label}
      className={cx("group relative grid place-items-center rounded-full bg-gold text-[#14110A] shadow-[0_0_0_1px_rgba(0,0,0,.4),0_20px_60px_-10px_rgba(233,185,73,.35)] transition hover:bg-gold-hi active:scale-[.98]",
        big ? "h-28 w-28 md:h-32 md:w-32" : "h-14 w-14")}>
      <span className="absolute inset-0 animate-breathe rounded-full border border-gold" aria-hidden />
      <Mic className={big ? "h-9 w-9" : "h-6 w-6"} strokeWidth={1.75} />
    </button>
  );
}

export function RecordingPanel({ r, onDone }: { r: ReturnType<typeof useRecorder>; onDone: () => void }) {
  const bars = 28;
  return (
    <div className="animate-rise flex flex-col items-center">
      <div className="relative grid h-32 w-32 place-items-center">
        <span className="absolute inset-0 rounded-full bg-gold/10" style={{ transform: `scale(${1 + r.level * 0.5})`, transition: "transform 80ms linear" }} />
        <span className="absolute inset-3 animate-breathe rounded-full border border-gold/60" />
        <span className="relative font-serif text-3xl tabular-nums">{mmss(r.seconds)}</span>
      </div>
      <div className="mt-6 flex h-10 items-center gap-[3px]" aria-hidden>
        {Array.from({ length: bars }).map((_, i) => {
          const wave = Math.sin((i / bars) * Math.PI);
          const h = 4 + r.level * 36 * wave * (0.6 + ((i * 7) % 5) / 10);
          return <span key={i} className="w-[3px] rounded-full bg-gold/80" style={{ height: r.phase === "paused" ? 4 : h, transition: "height 90ms linear" }} />;
        })}
      </div>
      <p className="mt-4 text-[14px] text-sub" aria-live="polite">{r.phase === "paused" ? "Paused" : "Listening. Take your time."}</p>
      <div className="mt-8 flex items-center gap-3">
        <button onClick={r.cancel} className="btn-ghost" aria-label="Cancel recording"><X className="h-4 w-4" /> Cancel</button>
        {r.phase === "paused"
          ? <button onClick={r.resume} className="btn-line" aria-label="Resume"><Play className="h-4 w-4" /> Resume</button>
          : <button onClick={r.pause} className="btn-line" aria-label="Pause"><Pause className="h-4 w-4" /> Pause</button>}
        <button onClick={onDone} className="btn-gold"><Square className="h-3.5 w-3.5 fill-current" /> Done</button>
      </div>
    </div>
  );
}

export async function transcribeBlob(blob: Blob): Promise<string> {
  const fd = new FormData();
  fd.append("audio", blob, "recording");
  let res: Response;
  try {
    res = await fetch("/api/transcribe", { method: "POST", body: fd });
  } catch {
    throw new Error("We couldn't reach the local app server. Your recording is still here.");
  }
  const j = (await res.json().catch(() => ({}))) as { text?: string; message?: string };
  if (!res.ok || !j.text) throw new Error(j.message || "We couldn't transcribe that recording. Your recording is still here. Try again or switch to text.");
  return j.text;
}
