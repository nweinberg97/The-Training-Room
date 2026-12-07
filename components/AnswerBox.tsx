"use client";
import { useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { useRecorder, transcribeBlob, mmss } from "./Recorder";
import { cx } from "./ui";

/** Text answer with optional local voice dictation. */
export function AnswerBox({
  value, onChange, onSubmit, placeholder, submitLabel = "Continue", disabled, rows = 4, serif = true,
}: {
  value: string; onChange: (v: string) => void; onSubmit: () => void; placeholder?: string;
  submitLabel?: string; disabled?: boolean; rows?: number; serif?: boolean;
}) {
  const r = useRecorder(180);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function toggle() {
    setErr(null);
    if (r.phase === "idle") { await r.start(); return; }
    const b = await r.stop();
    if (!b) return;
    setBusy(true);
    try {
      const t = await transcribeBlob(b);
      onChange(value ? `${value.trim()} ${t}` : t);
    } catch (e) {
      setErr((e as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && value.trim() && !disabled) onSubmit(); }}
        rows={rows}
        placeholder={placeholder}
        className={cx("input resize-y leading-relaxed", serif && "font-serif text-[18px]")}
        aria-label={placeholder ?? "Your answer"}
      />
      {(r.error || err) && <p className="mt-2 text-[13px] text-bad">{r.error || err}</p>}
      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" onClick={toggle} disabled={busy}
          className={cx("btn px-4 text-[14px]", r.phase !== "idle" ? "border border-gold bg-gold/10 text-gold" : "text-sub hover:bg-raised hover:text-fg")}
          aria-label={r.phase !== "idle" ? "Stop dictation" : "Dictate answer"}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : r.phase !== "idle" ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-4 w-4" />}
          {busy ? "Transcribing…" : r.phase !== "idle" ? `Stop · ${mmss(r.seconds)}` : "Speak"}
        </button>
        <button className="btn-gold" disabled={!value.trim() || disabled || r.phase !== "idle" || busy} onClick={onSubmit}>{submitLabel}</button>
      </div>
    </div>
  );
}
