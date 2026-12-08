"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Dialog, Field } from "./ui";
import { addCommitment, draftCommitment } from "@/lib/actions";
import { today } from "@/lib/db";
import type { Commitment } from "@/lib/types";

/** Every commitment is shown to the member and only saved when they approve it. */
export function CommitmentComposer({
  open, onClose, move, context, situationId, source, onSaved, defaultDays, goalId,
}: {
  open: boolean; onClose: () => void; move: string; context: string; situationId?: string;
  source: Commitment["source"]; onSaved?: (id: string) => void; defaultDays?: number; goalId?: string;
}) {
  const [desc, setDesc] = useState(move);
  const [done, setDone] = useState("");
  const [due, setDue] = useState(today(3));
  const [drafting, setDrafting] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDesc(move); setDone(""); setDue(today(defaultDays ?? 3)); setLocked(false);
    if (!move) return;
    let live = true;
    setDrafting(true);
    draftCommitment(context, move).then((d) => {
      if (!live) return;
      setDesc((cur) => (cur === move ? d.description : cur));
      setDone((cur) => cur || d.doneDefinition);
      setDue(today(defaultDays ?? (d.daysFromNow || 3)));
    }).finally(() => live && setDrafting(false));
    return () => { live = false; };
  }, [open, move, context, defaultDays]);

  async function save() {
    const id = await addCommitment({ description: desc.trim(), doneDefinition: done.trim(), dueDate: due, situationId, source, goalId });
    setLocked(true);
    setTimeout(() => { onSaved?.(id); onClose(); }, 900);
  }

  return (
    <Dialog open={open} onClose={onClose} title="Make your move.">
      {locked ? (
        <div className="animate-rise flex flex-col items-center py-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full border border-gold bg-gold/10"><Check className="h-6 w-6 text-gold" /></span>
          <p className="mt-5 font-serif text-2xl">Locked in.</p>
          <p className="mt-1 text-sub">Report back when it&apos;s done.</p>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-sub">What specifically will you do, and by when?{drafting && <span className="ml-2 text-[13px] italic text-muted">Your corner is tightening the wording…</span>}</p>
          <Field label="The move">
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className="input font-serif text-lg" placeholder="e.g. Book 45 minutes with Daniel and open with the decision" />
          </Field>
          <Field label="Done looks like" hint="How will you know you did it?">
            <input value={done} onChange={(e) => setDone(e.target.value)} className="input" placeholder="e.g. The conversation has happened, in person" />
          </Field>
          <Field label="By">
            <input type="date" value={due} min={today()} onChange={(e) => setDue(e.target.value)} className="input" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-ghost" onClick={onClose}>Not yet</button>
            <button className="btn-gold" disabled={!desc.trim() || !due} onClick={save}>Lock it in</button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
