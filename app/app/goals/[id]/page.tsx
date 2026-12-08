"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, Check, Minus, Pin, PinOff, Plus, Trash2 } from "lucide-react";
import { db, now, uid, weekKey } from "@/lib/db";
import { computeProgress, fmtNum, habitCount, logHabit, logNumber, setMilestones, statusLine, toggleMilestone, trackOf, undoHabit } from "@/lib/goals";
import { ProgressBar } from "@/components/Checkin";
import { Dialog, Pill, Section, cx, fmtDate } from "@/components/ui";
import { frameworks } from "@/config/coach.config";
import type { Goal, GoalUpdate } from "@/lib/types";

export default function GoalPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [del, setDel] = useState(false);

  const data = useLiveQuery(async () => {
    const d = db();
    const g = await d.goals.get(id);
    if (!g) return { g: null };
    const [ups, sits, checks, runs] = await Promise.all([
      d.goalUpdates.where("goalId").equals(id).toArray(),
      d.situations.filter((s) => s.goalId === id).toArray(),
      d.checkins.where("goalId").equals(id).toArray(),
      d.frameworkRuns.filter((r) => r.goalId === id).toArray(),
    ]);
    const timeline = [
      ...ups.filter((u) => u.source !== "habit").map((u) => ({ t: u.createdAt, kind: "Progress", text: u.value !== undefined ? `${fmtNum(u.value)} ${g.number?.unit ?? ""}${u.note ? ` · ${u.note}` : ""}` : u.note || `${u.progress}%`, href: undefined as string | undefined })),
      ...sits.map((s) => ({ t: s.createdAt, kind: "Entry", text: s.title, href: `/app/situations/${s.id}` })),
      ...checks.map((c) => ({ t: c.createdAt, kind: "Check-in", text: c.answer, href: undefined })),
      ...runs.map((r) => ({ t: r.updatedAt, kind: "Framework", text: `${frameworks.find((f) => f.id === r.frameworkId)?.name}${r.output ? ` · ${r.output.move}` : ""}`, href: `/app/frameworks/${r.frameworkId}?run=${r.id}` })),
    ].sort((a, b) => b.t.localeCompare(a.t));
    return { g, ups, timeline };
  }, [id]);
  if (!data) return null;
  if (!data.g) return <p className="py-20 text-center text-sub">Goal not found. <Link className="text-gold" href="/app/goals">Back to goals</Link></p>;
  const { g, ups = [], timeline = [] } = data;
  const track = trackOf(g);
  const progress = computeProgress(g, ups);

  return (
    <div className="animate-rise">
      <Link href="/app/goals" className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Goals</Link>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {g.status === "achieved" ? <Pill tone="ok">Achieved</Pill> : g.status === "paused" ? <Pill>Paused</Pill> : g.pinned ? <Pill tone="gold">Pinned to Today</Pill> : null}
        {g.targetDate && <span className="text-[13px] text-muted">Target {fmtDate(g.targetDate, { month: "long", day: "numeric", year: "numeric" })}</span>}
      </div>
      <h1 className="h-display mt-3 text-[38px] md:text-[48px]">{g.title}</h1>
      {g.why && <p className="mt-3 text-lg text-sub">{g.why}</p>}

      <div className="mt-8 rounded-2xl border border-gold-deep/60 bg-gold/[0.04] p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="label">{track === "habit" ? "This week" : "Where it stands"}</span>
            <p className="mt-2 font-serif text-[30px] leading-tight">{statusLine(g, ups)}</p>
          </div>
          <span className="font-serif text-[40px] leading-none text-gold tabular-nums">{progress}%</span>
        </div>
        <ProgressBar value={progress} className="mt-5 h-2" />
        {g.status === "active" && <div className="mt-6 border-t border-line pt-6"><Tracker g={g} ups={ups} /></div>}
      </div>

      {track === "milestones" && <Milestones g={g} />}
      {track !== "milestones" && g.milestones.length > 0 && <Milestones g={g} />}

      <Section title="Go deeper">
        <div className="flex flex-wrap gap-2">
          <Link href={`/app/frameworks/game-plan?goal=${g.id}`} className="btn-line text-[14px]">Build the Game Plan</Link>
          <Link href={`/app/frameworks/one-action-forward?goal=${g.id}`} className="btn-line text-[14px]">One Action Forward</Link>
          <Link href={`/app/frameworks/evidence-file?goal=${g.id}`} className="btn-ghost text-[14px]">Evidence File</Link>
        </div>
      </Section>

      <Section title="History">
        {timeline.length === 0 ? <p className="text-[14px] text-muted">Updates, related entries and frameworks will show up here.</p> : (
          <ol className="relative space-y-5 border-l border-line pl-5">
            {timeline.map((t, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-gold-deep" />
                <p className="text-[12px] text-muted">{fmtDate(t.t, { weekday: "short", month: "short", day: "numeric" })} · {t.kind}</p>
                {t.href ? <Link href={t.href} className="mt-0.5 block text-[15px] hover:text-gold">{t.text}</Link> : <p className="mt-0.5 text-[15px] text-sub">{t.text}</p>}
              </li>
            ))}
          </ol>
        )}
      </Section>

      <div className="mt-12 flex flex-wrap gap-2 border-t border-line pt-6">
        <button className="btn-ghost text-[14px]" onClick={() => db().goals.update(id, { pinned: !g.pinned, updatedAt: now() })}>{g.pinned ? <><PinOff className="h-4 w-4" /> Unpin</> : <><Pin className="h-4 w-4" /> Pin to Today</>}</button>
        {g.status === "active"
          ? <><button className="btn-ghost text-[14px]" onClick={() => db().goals.update(id, { status: "achieved", updatedAt: now() })}>Mark achieved</button><button className="btn-ghost text-[14px]" onClick={() => db().goals.update(id, { status: "paused", pinned: false, updatedAt: now() })}>Pause</button></>
          : <button className="btn-ghost text-[14px]" onClick={() => db().goals.update(id, { status: "active", updatedAt: now() })}>Reactivate</button>}
        <button className="btn-ghost text-[14px] text-bad" onClick={() => setDel(true)}>Delete</button>
      </div>

      <Dialog open={del} onClose={() => setDel(false)} title="Delete this goal?">
        <p className="text-sub">Its tracking history goes with it. Entries linked to it stay in your log.</p>
        <div className="mt-6 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setDel(false)}>Cancel</button>
          <button className="btn bg-bad text-white" onClick={async () => { await db().transaction("rw", db().goals, db().goalUpdates, async () => { await db().goals.delete(id); await db().goalUpdates.where("goalId").equals(id).delete(); }); router.push("/app/goals"); }}>Delete</button></div>
      </Dialog>
    </div>
  );
}

/** The one action that moves the bar, specific to how the goal is tracked. */
function Tracker({ g, ups }: { g: Goal; ups: GoalUpdate[] }) {
  const track = trackOf(g);
  const [val, setVal] = useState("");
  const [note, setNote] = useState("");

  if (track === "number" && g.number) {
    return (
      <div>
        <p className="text-[13px] text-sub">Log where it is now <span className="text-muted">(started at {fmtNum(g.number.start)}, target {fmtNum(g.number.target)} {g.number.unit})</span></p>
        <div className="mt-3 grid gap-2 sm:grid-cols-[150px_1fr_auto]">
          <input inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} placeholder={String(g.number.current)} className="input" aria-label={`Current ${g.number.unit}`} />
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What moved it? (optional)" className="input" />
          <button className="btn-gold" disabled={val === "" || isNaN(Number(val))} onClick={async () => { await logNumber(g, Number(val), note); setVal(""); setNote(""); }}>Update</button>
        </div>
      </div>
    );
  }

  if (track === "habit" && g.habit) {
    const count = habitCount(ups);
    const weeks = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - 7 * (5 - i));
      const wk = weekKey(d);
      return { wk, n: ups.filter((u) => u.source === "habit" && weekKey(new Date(u.createdAt)) === wk).length };
    });
    return (
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-center gap-3">
          <button className="btn-gold h-14 px-6 text-[16px]" onClick={() => logHabit(g)}><Plus className="h-5 w-5" /> Log one</button>
          {count > 0 && <button className="btn-ghost px-3" onClick={() => undoHabit(g)} aria-label="Undo last"><Minus className="h-4 w-4" /></button>}
        </div>
        <div aria-label="Last six weeks">
          <p className="mb-2 text-right text-[11px] uppercase tracking-[0.1em] text-muted">Last 6 weeks</p>
          <div className="flex items-end gap-1.5">
            {weeks.map((w) => {
              const hit = w.n >= g.habit!.perWeek;
              return <div key={w.wk} title={`${w.n} of ${g.habit!.perWeek}`} className={cx("w-6 rounded-sm", hit ? "bg-gold" : "bg-gold-deep/50")} style={{ height: 8 + Math.min(1, w.n / g.habit!.perWeek) * 32 }} />;
            })}
          </div>
        </div>
      </div>
    );
  }

  if (track === "milestones") return <p className="text-[14px] text-sub">Tick milestones below as you hit them. Progress updates on its own.</p>;

  return (
    <div>
      <p className="text-[13px] text-sub">This goal was set up before tracking types. Pick how to track it:</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-line text-[14px]" onClick={() => db().goals.update(g.id, { track: "milestones", updatedAt: now() })}>Milestones</button>
        <button className="btn-line text-[14px]" onClick={() => db().goals.update(g.id, { track: "habit", habit: { perWeek: 3, label: "times" }, updatedAt: now() })}>Weekly habit</button>
      </div>
    </div>
  );
}

function Milestones({ g }: { g: Goal }) {
  const [text, setText] = useState("");
  const add = async () => { if (!text.trim()) return; await setMilestones(g, [...g.milestones, { id: uid(), text: text.trim(), done: false }]); setText(""); };
  return (
    <Section title="Milestones">
      <ul className="divide-y divide-line rounded-2xl border border-line">
        {g.milestones.map((m) => (
          <li key={m.id} className="flex items-center gap-3 px-5 py-3.5">
            <button onClick={() => toggleMilestone(g, m.id)} aria-pressed={m.done} aria-label={m.done ? "Mark not done" : "Mark done"}
              className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-md border", m.done ? "border-gold bg-gold text-[#14110A]" : "border-line hover:border-gold-deep")}>
              {m.done && <Check className="h-4 w-4" />}
            </button>
            <span className={cx("flex-1 text-[15px]", m.done && "text-muted line-through")}>{m.text}</span>
            <button aria-label="Remove milestone" className="p-1 text-muted hover:text-bad" onClick={() => setMilestones(g, g.milestones.filter((x) => x.id !== m.id))}><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
        <li className="flex items-center gap-2 px-3 py-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a milestone" onKeyDown={(e) => e.key === "Enter" && add()}
            className="min-h-[44px] flex-1 bg-transparent px-2 text-[15px] placeholder:text-muted focus:outline-none" />
          <button aria-label="Add milestone" className="btn-ghost px-3" disabled={!text.trim()} onClick={add}><Plus className="h-4 w-4" /></button>
        </li>
      </ul>
    </Section>
  );
}
