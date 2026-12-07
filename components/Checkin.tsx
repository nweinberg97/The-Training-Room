"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { AnswerBox } from "./AnswerBox";
import { useCrisis } from "./ui";
import { addCheckin, logProgress } from "@/lib/actions";
import { screenText } from "@/lib/safety";
import type { CheckinPrompt } from "@/config/coach.config";
import type { Goal } from "@/lib/types";

/** One prompt, answered by voice or typing. Goal check-ins also move the progress bar. */
export function CheckinCard({ prompt, goal, done, compact }: { prompt: CheckinPrompt; goal?: Goal; done?: string; compact?: boolean }) {
  const crisis = useCrisis();
  const [answer, setAnswer] = useState("");
  const [progress, setProgress] = useState(goal?.progress ?? 0);
  const [saved, setSaved] = useState(false);
  const q = goal ? `Where's “${goal.title}” at? What moved it, or what's in the way?` : prompt.q;

  async function submit() {
    const a = answer.trim();
    await addCheckin({ promptId: prompt.id, kind: prompt.kind, prompt: q, answer: a, goalId: goal?.id });
    if (goal && progress !== goal.progress) await logProgress(goal.id, progress, a, "checkin");
    setSaved(true);
    if (screenText(a) === "crisis") crisis.show();
  }

  if (done || saved) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-line p-5">
        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold/15"><Check className="h-3.5 w-3.5 text-gold" /></span>
        <div className="min-w-0">
          <p className="text-[13px] text-muted">{q}</p>
          <p className="mt-1 text-[15px] text-sub">{done ?? answer}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "" : "rounded-2xl border border-line bg-surface p-5 md:p-6"}>
      {!compact && <p className="label">{prompt.kind === "morning" ? "Morning check-in" : prompt.kind === "evening" ? "Evening check-in" : prompt.kind === "weekly" ? "Weekly check-in" : "Goal check-in"}</p>}
      <p className="mt-2 font-serif text-[22px] leading-snug">{q}</p>
      {goal && (
        <div className="mt-5">
          <div className="flex items-center justify-between text-[13px]"><span className="text-sub">Progress</span><span className="font-semibold tabular-nums text-gold">{progress}%</span></div>
          <input type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(+e.target.value)} aria-label="Goal progress" className="mt-2 w-full accent-[rgb(var(--gold))]" />
        </div>
      )}
      <div className="mt-4"><AnswerBox value={answer} onChange={setAnswer} onSubmit={submit} placeholder={prompt.placeholder} submitLabel="Check in" rows={2} serif={false} /></div>
    </div>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-line ${className ?? ""}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${value}%` }} />
    </div>
  );
}
