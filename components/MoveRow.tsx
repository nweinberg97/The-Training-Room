"use client";
import { useState } from "react";
import { Check, MoreHorizontal } from "lucide-react";
import { db, now, stamp } from "@/lib/db";
import { cx, relDue } from "./ui";
import type { Commitment } from "@/lib/types";

/** A move you committed to. Tick it when it's done; that's the whole follow-through loop. */
export function MoveRow({ c, onEdit }: { c: Commitment; onEdit?: (c: Commitment) => void }) {
  const [note, setNote] = useState("");
  const [justDone, setJustDone] = useState(false);
  const overdue = c.status === "open" && c.dueDate < new Date().toLocaleDateString("en-CA");

  async function complete(outcome: "completed" | "not_completed" | "changed_plan") {
    await db().transaction("rw", db().commitments, db().reportBacks, async () => {
      await db().commitments.update(c.id, { status: outcome, completedAt: now(), updatedAt: now() });
      await db().reportBacks.add(stamp({ commitmentId: c.id, outcome, whatHappened: "", whatLearned: "", nextStep: "" }));
    });
    if (outcome === "completed") setJustDone(true);
  }

  async function saveNote() {
    const rb = await db().reportBacks.where("commitmentId").equals(c.id).last();
    if (rb && note.trim()) await db().reportBacks.update(rb.id, { whatHappened: note.trim(), updatedAt: now() });
    setJustDone(false);
  }

  if (justDone) {
    return (
      <div className="animate-rise px-5 py-4">
        <p className="flex items-center gap-2 text-[15px]"><Check className="h-4 w-4 text-gold" /> Done. Nice work.</p>
        <div className="mt-3 flex gap-2">
          <input autoFocus value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveNote()} placeholder="How did it go? (optional)" className="input min-h-[44px] py-2 text-[14px]" />
          <button className="btn-line shrink-0 px-4 text-[14px]" onClick={saveNote}>{note.trim() ? "Save" : "Skip"}</button>
        </div>
      </div>
    );
  }

  const done = c.status !== "open";
  return (
    <div className="group flex items-center gap-4 px-5 py-4">
      <button onClick={() => !done && complete("completed")} disabled={done} aria-label={done ? "Done" : `Mark "${c.description}" done`}
        className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full border transition", done ? "border-gold bg-gold text-[#14110A]" : "border-gold-deep hover:border-gold hover:bg-gold/10")}>
        {done && <Check className="h-4 w-4" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cx("text-[15px]", done && "text-muted line-through")}>{c.description}</p>
        {!done && <p className={cx("mt-0.5 text-[12px]", overdue ? "text-gold" : "text-muted")}>{overdue ? `Was due ${relDue(c.dueDate).toLowerCase()}` : `By ${relDue(c.dueDate).toLowerCase()}`}</p>}
      </div>
      {!done && (
        <details className="relative">
          <summary className="list-none rounded-lg p-2 text-muted hover:bg-raised hover:text-fg [&::-webkit-details-marker]:hidden" aria-label="More options"><MoreHorizontal className="h-4 w-4" /></summary>
          <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-line bg-raised text-[14px] shadow-xl">
            <button className="block w-full px-4 py-2.5 text-left hover:bg-surface" onClick={() => complete("not_completed")}>Didn&apos;t happen</button>
            <button className="block w-full px-4 py-2.5 text-left hover:bg-surface" onClick={() => complete("changed_plan")}>Changed the plan</button>
            {onEdit && <button className="block w-full px-4 py-2.5 text-left hover:bg-surface" onClick={() => onEdit(c)}>Edit</button>}
          </div>
        </details>
      )}
    </div>
  );
}
