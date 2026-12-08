"use client";
import { useEffect, useState } from "react";
import { Hash, ListChecks, Repeat } from "lucide-react";
import { addGoal } from "@/lib/actions";
import { Dialog, Field, cx } from "./ui";
import type { Goal } from "@/lib/types";

type Track = "number" | "milestones" | "habit";
const TRACKS: { id: Track; icon: typeof Hash; name: string; ex: string }[] = [
  { id: "number", icon: Hash, name: "A number", ex: "ARR, deals closed, weight, hires" },
  { id: "milestones", icon: ListChecks, name: "Milestones", ex: "Steps you tick off: hire a VP, launch a tier" },
  { id: "habit", icon: Repeat, name: "A weekly habit", ex: "Home for dinner 4× a week, 3 workouts" },
];

/** Goals are tracked by something real (a number, milestones or a weekly habit), never a guessed percentage. */
export function NewGoal({ open, onClose, onCreated, initial }: { open: boolean; onClose: () => void; onCreated?: (id: string) => void; initial?: { title?: string; why?: string; measure?: string } }) {
  const [title, setTitle] = useState("");
  const [why, setWhy] = useState("");
  const [target, setTarget] = useState("");
  const [track, setTrack] = useState<Track>("number");
  const [start, setStart] = useState("");
  const [goalNum, setGoalNum] = useState("");
  const [unit, setUnit] = useState("");
  const [ms, setMs] = useState("");
  const [perWeek, setPerWeek] = useState("3");
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? ""); setWhy(initial?.why ?? ""); setTarget(""); setTrack("number");
    setStart(""); setGoalNum(""); setUnit(""); setMs(""); setPerWeek("3"); setLabel("");
  }, [open, initial?.title, initial?.why]);

  const valid = title.trim() && (
    track === "number" ? start !== "" && goalNum !== "" && Number(start) !== Number(goalNum)
    : track === "milestones" ? ms.split("\n").some((x) => x.trim())
    : Number(perWeek) > 0 && label.trim());

  async function save() {
    const base = { title: title.trim(), why: why.trim(), targetDate: target, track: track as Goal["track"] };
    let id: string;
    if (track === "number") id = await addGoal({ ...base, measure: `${goalNum} ${unit}`.trim(), number: { start: Number(start), target: Number(goalNum), current: Number(start), unit: unit.trim() } });
    else if (track === "milestones") { const list = ms.split("\n").map((x) => x.trim()).filter(Boolean); id = await addGoal({ ...base, measure: `${list.length} milestones done`, milestones: list }); }
    else id = await addGoal({ ...base, measure: `${perWeek} ${label.trim()} a week`, habit: { perWeek: Number(perWeek), label: label.trim() } });
    onClose(); onCreated?.(id);
  }

  return (
    <Dialog open={open} onClose={onClose} title="Set a goal" wide>
      <div className="space-y-5">
        <Field label="The goal"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input font-serif text-lg" placeholder="e.g. Double ARR in 18 months" /></Field>
        <Field label="Why it matters (optional)"><textarea value={why} onChange={(e) => setWhy(e.target.value)} rows={2} className="input" placeholder="Go one level deeper than the business reason" /></Field>

        <div>
          <p className="mb-2 text-[13px] font-medium text-sub">How will you track it?</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {TRACKS.map((t) => (
              <button key={t.id} type="button" onClick={() => setTrack(t.id)} aria-pressed={track === t.id}
                className={cx("rounded-xl border p-4 text-left transition", track === t.id ? "border-gold bg-gold/10" : "border-line hover:border-gold-deep")}>
                <t.icon className={cx("h-5 w-5", track === t.id ? "text-gold" : "text-muted")} />
                <p className={cx("mt-3 font-semibold", track === t.id && "text-gold")}>{t.name}</p>
                <p className="mt-1 text-[12px] leading-snug text-muted">{t.ex}</p>
              </button>
            ))}
          </div>
        </div>

        {track === "number" && (
          <div className="grid grid-cols-3 gap-3">
            <Field label="Where you are now"><input inputMode="decimal" value={start} onChange={(e) => setStart(e.target.value)} className="input" placeholder="12" /></Field>
            <Field label="Target"><input inputMode="decimal" value={goalNum} onChange={(e) => setGoalNum(e.target.value)} className="input" placeholder="24" /></Field>
            <Field label="Unit"><input value={unit} onChange={(e) => setUnit(e.target.value)} className="input" placeholder="$M ARR" /></Field>
          </div>
        )}
        {track === "milestones" && (
          <Field label="Milestones, one per line" hint="Progress = milestones done. Not sure what they are? Run Build the Game Plan.">
            <textarea value={ms} onChange={(e) => setMs(e.target.value)} rows={4} className="input" placeholder={"Hire VP Engineering\nClose 3 enterprise deals\nLaunch the self-serve tier"} />
          </Field>
        )}
        {track === "habit" && (
          <div className="grid grid-cols-[110px_1fr] gap-3">
            <Field label="Times a week"><input inputMode="numeric" value={perWeek} onChange={(e) => setPerWeek(e.target.value)} className="input" /></Field>
            <Field label="What counts" hint="You'll tap + each time it happens."><input value={label} onChange={(e) => setLabel(e.target.value)} className="input" placeholder="dinners at home" /></Field>
          </div>
        )}

        <Field label="Target date (optional)"><input type="date" value={target} onChange={(e) => setTarget(e.target.value)} className="input" /></Field>
        <p className="text-[12px] text-muted">New goals are pinned to Today (up to three).</p>
        <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-gold" disabled={!valid} onClick={save}>Set goal</button></div>
      </div>
    </Dialog>
  );
}
