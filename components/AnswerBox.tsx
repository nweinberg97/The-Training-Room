"use client";
import { useVoice } from "@/lib/voice";
import { MicButton } from "./Voice";
import { cx } from "./ui";

/** Text answer with voice: words appear as you speak (local MLX Whisper, or browser dictation as a fallback). */
export function AnswerBox({
  value, onChange, onSubmit, placeholder, submitLabel = "Continue", disabled, rows = 4, serif = true, secondary,
}: {
  value: string; onChange: (v: string) => void; onSubmit: () => void; placeholder?: string;
  submitLabel?: string; disabled?: boolean; rows?: number; serif?: boolean; secondary?: React.ReactNode;
}) {
  const v = useVoice(180);
  const shown = v.listening || v.finishing ? v.transcript : value;
  return (
    <div>
      <textarea
        value={shown}
        readOnly={v.listening || v.finishing}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && value.trim() && !disabled) onSubmit(); }}
        rows={rows}
        placeholder={v.listening ? "Listening…" : placeholder}
        className={cx("input resize-y leading-relaxed", serif && "font-serif text-[18px]", v.listening && "border-gold-deep")}
        aria-label={placeholder ?? "Your answer"}
      />
      {v.error && <p className="mt-2 text-[13px] text-bad">{v.error}</p>}
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MicButton v={v} initial={value} onText={(t) => onChange(t)} />
          {secondary}
        </div>
        <button className="btn-gold" disabled={!value.trim() || disabled || v.listening || v.finishing} onClick={onSubmit}>{submitLabel}</button>
      </div>
    </div>
  );
}
