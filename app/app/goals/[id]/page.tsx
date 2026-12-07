"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, Check, Pin, PinOff, Plus, Trash2 } from "lucide-react";
import { db, now, uid } from "@/lib/db";
import { logProgress } from "@/lib/actions";
import { CheckinCard, ProgressBar } from "@/components/Checkin";
import { Dialog, Pill, Section, cx, fmtDate } from "@/components/ui";
import { checkins, frameworks } from "@/config/coach.config";

export default function GoalPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [newMs, setNewMs] = useState("");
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
      ...ups.map((u) => ({ t: u.createdAt, kind: "Progress", text: `${u.progress}%${u.note ? ` · ${u.note}` : ""}`, href: undefined as string | undefined })),
      ...sits.map((s) => ({ t: s.createdAt, kind: "Entry", text: s.title, href: `/app/situations/${s.id}` })),
      ...checks.filter((c) => !ups.some((u) => Math.abs(new Date(u.createdAt).getTime() - new Date(c.createdAt).getTime()) < 5000)).map((c) => ({ t: c.createdAt, kind: "Check-in", text: c.answer, href: undefined })),
      ...runs.map((r) => ({ t: r.updatedAt, kind: "Framework", text: `${frameworks.find((f) => f.id === r.frameworkId)?.name}${r.output ? ` · ${r.output.move}` : ""}`, href: `/app/frameworks/${r.frameworkId}?run=${r.id}` })),
    ].sort((a, b) => b.t.localeCompare(a.t));
    return { g, timeline };
  }, [id]);
  if (!data) return null;
  if (!data.g) return <p className="py-20 text-center text-sub">Goal not found. <Link className="text-gold" href="/app/goals">Back to goals</Link></p>;
  const { g, timeline = [] } = data;

  const toggleMs = async (msId: string) => {
    const milestones = g.milestones.map((m) => (m.id === msId ? { ...m, done: !m.done } : m));
    await db().goals.update(id, { milestones, updatedAt: now() });
    const doneCount = milestones.filter((m) => m.done).length;
    const implied = Math.round((doneCount / milestones.length) * 100);
    if (implied > g.progress) await logProgress(id, implied, `Milestone: ${g.milestones.find((m) => m.id === msId)?.text}`, "manual");
  };

  return (
    <div className="animate-rise">
      <Link href="/app/goals" className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Goals</Link>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {g.status === "achieved" ? <Pill tone="ok">Achieved</Pill> : g.status === "paused" ? <Pill>Paused</Pill> : g.pinned ? <Pill tone="gold">Pinned to Today</Pill> : null}
        {g.targetDate && <span className="text-[13px] text-muted">Target {fmtDate(g.targetDate, { month: "long", day: "numeric", year: "numeric" })}</span>}
      </div>
      <h1 className="h-display mt-3 text-[38px] md:text-[48px]">{g.title}</h1>

      <div className="mt-8 rounded-2xl border border-gold-deep/60 bg-gold/[0.04] p-6">
        <div className="flex items-end justify-between"><span className="label">Progress</span><span className="font-serif text-[44px] leading-none text-gold tabular-nums">{g.progress}%</span></div>
        <ProgressBar value={g.progress} className="mt-4 h-2" />
      </div>

      {(g.why || g.measure) && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {g.why && <div className="card p-5"><p className="text-[12px] font-semibold uppercase tracking-label text-muted">Why it matters</p><p className="mt-2 leading-relaxed">{g.why}</p></div>}
          {g.measure && <div className="card p-5"><p className="text-[12px] font-semibold uppercase tracking-label text-muted">You&apos;ll know you&apos;ve won when</p><p className="mt-2 leading-relaxed">{g.measure}</p></div>}
        </div>
      )}

      {g.status === "active" && <Section title="Check in on this goal"><CheckinCard prompt={checkins[3]} goal={g} /></Section>}

      <Section title="Milestones">
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {g.milestones.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-5 py-3.5">
              <button onClick={() => toggleMs(m.id)} aria-pressed={m.done} aria-label={m.done ? "Mark not done" : "Mark done"}
                className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-md border", m.done ? "border-gold bg-gold text-[#14110A]" : "border-line hover:border-gold-deep")}>
                {m.done && <Check className="h-4 w-4" />}
              </button>
              <span className={cx("flex-1 text-[15px]", m.done && "text-muted line-through")}>{m.text}</span>
              <button aria-label="Remove milestone" className="p-1 text-muted hover:text-bad" onClick={() => db().goals.update(id, { milestones: g.milestones.filter((x) => x.id !== m.id), updatedAt: now() })}><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
          <li className="flex items-center gap-2 px-3 py-2">
            <input value={newMs} onChange={(e) => setNewMs(e.target.value)} placeholder="Add a milestone" className="min-h-[44px] flex-1 bg-transparent px-2 text-[15px] placeholder:text-muted focus:outline-none"
              onKeyDown={async (e) => { if (e.key === "Enter" && newMs.trim()) { await db().goals.update(id, { milestones: [...g.milestones, { id: uid(), text: newMs.trim(), done: false }], updatedAt: now() }); setNewMs(""); } }} />
            <button aria-label="Add milestone" className="btn-ghost px-3" disabled={!newMs.trim()} onClick={async () => { await db().goals.update(id, { milestones: [...g.milestones, { id: uid(), text: newMs.trim(), done: false }], updatedAt: now() }); setNewMs(""); }}><Plus className="h-4 w-4" /></button>
          </li>
        </ul>
      </Section>

      <Section title="Go deeper">
        <div className="flex flex-wrap gap-2">
          <Link href={`/app/frameworks/game-plan?goal=${g.id}`} className="btn-line text-[14px]">Build the Game Plan</Link>
          <Link href={`/app/frameworks/evidence-file?goal=${g.id}`} className="btn-line text-[14px]">Evidence File</Link>
          <Link href={`/app/frameworks/define-the-win?goal=${g.id}`} className="btn-ghost text-[14px]">Define the Win</Link>
        </div>
      </Section>

      <Section title="History">
        {timeline.length === 0 ? <p className="text-[14px] text-muted">Check-ins, progress and related entries will show up here.</p> : (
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
          ? <><button className="btn-ghost text-[14px]" onClick={() => logProgress(id, 100, "Achieved", "manual")}>Mark achieved</button><button className="btn-ghost text-[14px]" onClick={() => db().goals.update(id, { status: "paused", pinned: false, updatedAt: now() })}>Pause</button></>
          : <button className="btn-ghost text-[14px]" onClick={() => db().goals.update(id, { status: "active", updatedAt: now() })}>Reactivate</button>}
        <button className="btn-ghost text-[14px] text-bad" onClick={() => setDel(true)}>Delete</button>
      </div>

      <Dialog open={del} onClose={() => setDel(false)} title="Delete this goal?">
        <p className="text-sub">Its progress history goes with it. Entries linked to it stay in your log.</p>
        <div className="mt-6 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setDel(false)}>Cancel</button>
          <button className="btn bg-bad text-white" onClick={async () => { await db().transaction("rw", db().goals, db().goalUpdates, async () => { await db().goals.delete(id); await db().goalUpdates.where("goalId").equals(id).delete(); }); router.push("/app/goals"); }}>Delete</button></div>
      </Dialog>
    </div>
  );
}
