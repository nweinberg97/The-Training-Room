"use client";
import { useVoice } from "@/lib/voice";
import { MicButton } from "./Voice";
import { cx } from "./ui";

/** Text answer with voice dictation (local MLX Whisper, or the browser's dictation as a fallback). */
export function AnswerBox({
  value, onChange, onSubmit, placeholder, submitLabel = "Continue", disabled, rows = 4, serif = true, secondary,
}: {
  value: string; onChange: (v: string) => void; onSubmit: () => void; placeholder?: string;
  submitLabel?: string; disabled?: boolean; rows?: number; serif?: boolean; secondary?: React.ReactNode;
}) {
  const v = useVoice(180);
  const shown = v.listening && v.mode === "browser" && v.interim ? `${value ? value.trim() + " " : ""}${v.interim}` : value;
  return (
    <div>
      <textarea
        value={shown}
        readOnly={v.listening}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && value.trim() && !disabled) onSubmit(); }}
        rows={rows}
        placeholder={placeholder}
        className={cx("input resize-y leading-relaxed", serif && "font-serif text-[18px]")}
        aria-label={placeholder ?? "Your answer"}
      />
      {v.error && <p className="mt-2 text-[13px] text-bad">{v.error}{v.failedBlob && <button className="ml-2 font-semibold text-gold" onClick={v.retry}>Retry</button>}</p>}
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MicButton v={v} onText={(t) => onChange(value ? `${value.trim()} ${t}` : t)} />
          {secondary}
        </div>
        <button className="btn-gold" disabled={!value.trim() || disabled || v.listening || v.busy} onClick={onSubmit}>{submitLabel}</button>
      </div>
    </div>
  );
}
