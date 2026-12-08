"use client";
import { Loader2, Mic, Square } from "lucide-react";
import { useVoice } from "@/lib/voice";
import { cx } from "./ui";

export type Voice = ReturnType<typeof useVoice>;
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Recording mode: the mic stays on, your words appear as you speak, tap to finish. */
export function VoicePanel({ v, onCancel }: { v: Voice; onCancel: () => void }) {
  const level = v.mode === "browser" ? (v.transcript ? 0.35 : 0.12) : v.level;
  return (
    <div className="animate-rise flex flex-col items-center text-center">
      <p className="label flex items-center gap-2">{!v.finishing && <span className="h-2 w-2 animate-pulse rounded-full bg-bad" />}{v.finishing ? "Finishing up" : "Recording"}</p>
      <button onClick={() => v.stop()} disabled={v.finishing} aria-label="Stop recording"
        className="relative mt-8 grid h-32 w-32 place-items-center rounded-full border-2 border-gold bg-ink text-gold transition active:scale-[.98]">
        <span className="absolute inset-0 rounded-full bg-gold/15" style={{ transform: `scale(${1 + level * 0.6})`, transition: "transform 90ms linear" }} aria-hidden />
        <span className="absolute -inset-2 animate-breathe rounded-full border border-gold/50" aria-hidden />
        {v.finishing ? <Loader2 className="relative h-9 w-9 animate-spin" /> : <Square className="relative h-8 w-8 fill-current" />}
      </button>
      <p className="mt-4 font-serif text-xl tabular-nums text-sub">{mmss(v.seconds)}</p>
      <div className="mt-8 min-h-[120px] w-full max-w-xl" aria-live="polite">
        {v.transcript
          ? <p className="font-serif text-[21px] leading-relaxed text-fg">{v.transcript}{!v.finishing && <span className="ml-1 inline-block h-5 w-[2px] translate-y-1 animate-pulse bg-gold" />}</p>
          : <p className="font-serif text-[19px] italic text-muted">{v.mode === "local" ? "Start talking. Your words will appear here every few seconds." : "Start talking. Your words will appear here."}</p>}
      </div>
      {v.error && <p className="mt-4 text-[13px] text-bad">{v.error}</p>}
      <p className="mt-6 text-[13px] text-muted">{v.finishing ? "Getting your last words…" : "Tap the square when you're done. You'll see everything before anything happens."}</p>
      <button onClick={onCancel} className="mt-4 text-[13px] text-muted underline-offset-4 hover:text-bad hover:underline">Discard</button>
    </div>
  );
}

/** Compact mic toggle for answer fields. */
export function MicButton({ v, onText, initial = "", className }: { v: Voice; onText: (t: string) => void; initial?: string; className?: string }) {
  if (v.mode === "none") return null;
  const live = v.listening;
  return (
    <button type="button" disabled={v.finishing || v.mode === "checking"}
      onClick={() => (live ? v.stop() : v.start(onText, initial))}
      aria-label={live ? "Stop dictation" : "Speak your answer"}
      className={cx("btn px-4 text-[14px]", live ? "border border-gold bg-gold/10 text-gold" : "text-sub hover:bg-raised hover:text-fg", className)}>
      {v.finishing ? <Loader2 className="h-4 w-4 animate-spin" /> : live ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-4 w-4" />}
      {v.finishing ? "Finishing…" : live ? `Stop · ${mmss(v.seconds)}` : "Speak"}
    </button>
  );
}
