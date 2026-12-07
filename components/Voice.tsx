"use client";
import { Loader2, Mic, Pause, Play, Square, X } from "lucide-react";
import { useVoice } from "@/lib/voice";
import { mmss } from "./Recorder";
import { cx } from "./ui";

export type Voice = ReturnType<typeof useVoice>;

/** Large listening state: timer, level, live words (browser mode), controls. */
export function VoicePanel({ v }: { v: Voice }) {
  const bars = 28;
  const level = v.mode === "browser" ? (v.interim ? 0.5 + 0.3 * Math.sin(Date.now() / 180) : 0.15) : v.level;
  return (
    <div className="animate-rise flex flex-col items-center">
      <div className="relative grid h-32 w-32 place-items-center">
        <span className="absolute inset-0 rounded-full bg-gold/10" style={{ transform: `scale(${1 + level * 0.5})`, transition: "transform 90ms linear" }} />
        <span className="absolute inset-3 animate-breathe rounded-full border border-gold/60" />
        <span className="relative font-serif text-3xl tabular-nums">{mmss(v.seconds)}</span>
      </div>
      <div className="mt-6 flex h-10 items-center gap-[3px]" aria-hidden>
        {Array.from({ length: bars }).map((_, i) => {
          const wave = Math.sin((i / bars) * Math.PI);
          const h = 4 + level * 36 * wave * (0.6 + ((i * 7) % 5) / 10);
          return <span key={i} className="w-[3px] rounded-full bg-gold/80" style={{ height: v.paused ? 4 : h, transition: "height 90ms linear" }} />;
        })}
      </div>
      {v.mode === "browser" && v.interim
        ? <p className="mt-5 max-w-lg text-center font-serif text-[19px] leading-relaxed text-fg" aria-live="polite">{v.interim}</p>
        : <p className="mt-4 text-[14px] text-sub" aria-live="polite">{v.paused ? "Paused" : "Listening. Take your time."}</p>}
      <div className="mt-8 flex items-center gap-3">
        <button onClick={v.cancel} className="btn-ghost"><X className="h-4 w-4" /> Cancel</button>
        {v.mode === "local" && (v.paused
          ? <button onClick={v.resume} className="btn-line"><Play className="h-4 w-4" /> Resume</button>
          : <button onClick={v.pause} className="btn-line"><Pause className="h-4 w-4" /> Pause</button>)}
        <button onClick={() => v.stop()} className="btn-gold"><Square className="h-3.5 w-3.5 fill-current" /> Done</button>
      </div>
    </div>
  );
}

/** Compact mic toggle for answer fields. */
export function MicButton({ v, onText, className }: { v: Voice; onText: (t: string) => void; className?: string }) {
  if (v.mode === "none") return null;
  const live = v.listening;
  return (
    <button type="button" disabled={v.busy || v.mode === "checking"}
      onClick={() => (live ? v.stop() : v.start(onText))}
      aria-label={live ? "Stop dictation" : "Speak your answer"}
      className={cx("btn px-4 text-[14px]", live ? "border border-gold bg-gold/10 text-gold" : "text-sub hover:bg-raised hover:text-fg", className)}>
      {v.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : live ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-4 w-4" />}
      {v.busy ? "Transcribing…" : live ? `Stop · ${mmss(v.seconds)}` : "Speak"}
    </button>
  );
}
