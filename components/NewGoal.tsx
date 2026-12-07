"use client";
import { useEffect, useState } from "react";
import { addGoal } from "@/lib/actions";
import { Dialog, Field } from "./ui";

export function NewGoal({ open, onClose, onCreated, initial }: { open: boolean; onClose: () => void; onCreated?: (id: string) => void; initial?: { title?: string; why?: string; measure?: string } }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [why, setWhy] = useState(initial?.why ?? "");
  const [measure, setMeasure] = useState(initial?.measure ?? "");
  const [target, setTarget] = useState("");
  const [ms, setMs] = useState("");
  useEffect(() => { if (open) { setTitle(initial?.title ?? ""); setWhy(initial?.why ?? ""); setMeasure(initial?.measure ?? ""); } }, [open, initial?.title, initial?.why, initial?.measure]);
  async function save() {
    const id = await addGoal({ title: title.trim(), why: why.trim(), measure: measure.trim(), targetDate: target, milestones: ms.split("\n").map((x) => x.trim()) });
    setTitle(""); setWhy(""); setMeasure(""); setTarget(""); setMs("");
    onClose(); onCreated?.(id);
  }
  return (
    <Dialog open={open} onClose={onClose} title="Set a goal">
      <div className="space-y-5">
        <Field label="The goal"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input font-serif text-lg" placeholder="e.g. Double revenue in 18 months" /></Field>
        <Field label="Why it matters"><textarea value={why} onChange={(e) => setWhy(e.target.value)} rows={2} className="input" placeholder="Go one level deeper than the business reason" /></Field>
        <Field label="How you'll know you've won"><input value={measure} onChange={(e) => setMeasure(e.target.value)} className="input" placeholder="e.g. $24M ARR, home for dinner 4 nights a week" /></Field>
        <Field label="Target date (optional)"><input type="date" value={target} onChange={(e) => setTarget(e.target.value)} className="input" /></Field>
        <Field label="Milestones (optional, one per line)"><textarea value={ms} onChange={(e) => setMs(e.target.value)} rows={3} className="input" placeholder={"Hire VP Engineering\nClose 3 enterprise deals"} /></Field>
        <p className="text-[12px] text-muted">New goals are pinned to Today (up to three).</p>
        <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-gold" disabled={!title.trim()} onClick={save}>Set goal</button></div>
      </div>
    </Dialog>
  );
}
