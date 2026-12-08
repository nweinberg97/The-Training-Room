"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, ArrowRight, Flag, Pencil, Swords, Target, MessageSquareWarning, ChevronDown, Dumbbell } from "lucide-react";
import { frameworks } from "@/config/coach.config";
import { db, now } from "@/lib/db";
import { refineSituation } from "@/lib/actions";
import { AIError, CrisisSignal, situationText } from "@/lib/client";
import { CommitmentComposer } from "@/components/CommitmentComposer";
import { Dialog, ErrorNote, Section, Thinking, fmtDate, relDue, useCrisis } from "@/components/ui";
import type { Situation } from "@/lib/types";


export default function SituationPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().get("new") === "1";
  const crisis = useCrisis();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<Situation>>({});
  const [correctOpen, setCorrectOpen] = useState(false);
  const [correction, setCorrection] = useState("");
  const [refining, setRefining] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [move, setMove] = useState<string | null>(null);
  const [showTx, setShowTx] = useState(false);

  const data = useLiveQuery(async () => {
    const d = db();
    const s = await d.situations.get(id);
    if (!s) return { s: null };
    const [commitments, reviews, spars, goals] = await Promise.all([
      d.commitments.where("situationId").equals(id).toArray(),
      d.reviews.where("situationId").equals(id).toArray(),
      d.sparSessions.where("situationId").equals(id).toArray(),
      d.goals.where("status").equals("active").toArray(),
    ]);
    return { s, commitments, reviews, spars, goals };
  }, [id]);
  if (!data) return null;
  if (!data.s) return <p className="py-20 text-center text-sub">This situation doesn&apos;t exist on this device. <Link className="text-gold" href="/app/situations">Back to situations</Link></p>;
  const { s, commitments = [], reviews = [], spars = [], goals = [] } = data;
  const linked = goals.find((g) => g.id === s.goalId);
  const suggested = frameworks.filter((f) => f.kind !== "spar" && s.lenses.some((l) => l.id === f.lens)).slice(0, 2);
  const openSpar = spars.find((x) => x.status === "in_progress");

  async function refine() {
    setRefining(true); setErr(null);
    try {
      await refineSituation(id, correction);
      setCorrectOpen(false); setCorrection("");
    } catch (e) {
      if (e instanceof CrisisSignal) { setCorrectOpen(false); crisis.show(); }
      else setErr(e instanceof AIError ? e.message : "Couldn't update it. Your correction is still here.");
    } finally { setRefining(false); }
  }

  const points = s.points?.length ? s.points : [s.summary, s.stuck].filter((x) => x && !/^Not stuck/i.test(x));
  const next = s.suggestedMoves[0];
  const exercise = suggested[0];
  const hasNext = commitments.some((c) => c.status === "open");

  async function saveEdits() {
    const pts = (draft.points as unknown as string | undefined);
    await db().situations.update(id, { title: draft.title ?? s.title, ...(pts !== undefined ? { points: String(pts).split("\n").map((x) => x.trim()).filter(Boolean) } : {}), userEdited: true, updatedAt: now() });
    setEditing(false); setDraft({});
  }

  return (
    <div className="animate-rise">
      <Link href={isNew ? "/app" : "/app/log"} className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> {isNew ? "Today" : "Log"}</Link>

      <p className="mt-6 text-[13px] text-muted">{fmtDate(s.createdAt, { weekday: "long", month: "long", day: "numeric" })}{isNew && <span className="ml-2 text-gold">· Saved to your log</span>}</p>
      {editing
        ? <input value={draft.title ?? s.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="input mt-3 font-serif text-3xl" />
        : <h1 className="h-display mt-2 text-[36px] md:text-[44px]">{s.title}</h1>}

      <div className="mt-8">
        <p className="label">What you said</p>
        {editing ? (
          <textarea rows={6} className="input mt-3" value={(draft.points as unknown as string) ?? points.join("\n")} onChange={(e) => setDraft({ ...draft, points: e.target.value as unknown as string[] })} aria-label="One point per line" />
        ) : (
          <ul className="mt-4 space-y-3">
            {points.map((p, i) => <li key={i} className="flex gap-3 text-[17px] leading-relaxed"><span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{p}</li>)}
          </ul>
        )}
        {editing ? (
          <div className="mt-3 flex gap-2"><button className="btn-gold" onClick={saveEdits}>Save</button><button className="btn-ghost" onClick={() => { setEditing(false); setDraft({}); }}>Cancel</button></div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
            {s.transcript && <button onClick={() => setShowTx((x) => !x)} className="inline-flex items-center gap-1 hover:text-sub" aria-expanded={showTx}><ChevronDown className={`h-3.5 w-3.5 transition ${showTx ? "rotate-180" : ""}`} /> Full transcript</button>}
            <button className="inline-flex items-center gap-1 hover:text-sub" onClick={() => setEditing(true)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
            <button className="inline-flex items-center gap-1 hover:text-sub" onClick={() => setCorrectOpen(true)}><MessageSquareWarning className="h-3.5 w-3.5" /> Not quite right?</button>
          </div>
        )}
        {showTx && s.transcript && <p className="mt-4 whitespace-pre-wrap border-l-2 border-line pl-4 font-serif text-[17px] italic leading-relaxed text-sub">{s.transcript}</p>}
      </div>

      {s.possibleBlindSpot && (
        <div className="mt-10 rounded-2xl border border-gold-deep/50 bg-gold/[0.04] p-5">
          <p className="label">Worth thinking about</p>
          <p className="mt-2 font-serif text-[20px] italic leading-snug">{s.possibleBlindSpot}</p>
        </div>
      )}

      <Section title="Next step">
        {hasNext ? (
          <ul className="space-y-2">{commitments.filter((c) => c.status === "open").map((c) => <li key={c.id} className="card flex items-center gap-3 p-4"><Target className="h-4 w-4 shrink-0 text-gold" /><span className="flex-1">{c.description}</span><span className="text-[13px] text-muted">{relDue(c.dueDate)}</span></li>)}</ul>
        ) : next ? (
          <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <p className="flex-1 font-medium">{next.description}</p>
            <button className="btn-gold shrink-0 text-[14px]" onClick={() => setMove(next.description)}>Add to my next steps</button>
          </div>
        ) : null}
        {!hasNext && <button className="mt-3 text-[14px] text-sub hover:text-fg" onClick={() => setMove("")}>+ Write my own</button>}
      </Section>

      <Section title="Connected to">
        <label className="flex items-center gap-3 rounded-2xl border border-line px-4 py-2">
          <Flag className="h-4 w-4 shrink-0 text-gold-deep" />
          <select value={s.goalId ?? ""} onChange={(e) => db().situations.update(id, { goalId: e.target.value || undefined, updatedAt: now() })}
            className="min-h-[44px] min-w-0 flex-1 truncate bg-transparent text-[15px] focus:outline-none" aria-label="Linked goal">
            <option value="">No goal</option>
            {goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
          {linked && <Link href={`/app/goals/${linked.id}`} className="shrink-0 text-[13px] text-gold">Open</Link>}
        </label>
      </Section>

      <Section title="Want to go deeper?">
        <ul className="divide-y divide-line rounded-2xl border border-line">
          <li><Link href={`/app/situations/${id}/spar${openSpar ? `?s=${openSpar.id}` : ""}`} className="flex items-center gap-4 px-5 py-4 hover:bg-surface">
            <Swords className="h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} />
            <span className="flex-1"><span className="block">Practice the conversation</span><span className="text-[13px] text-muted">If this involves talking to someone: rehearse it in three short rounds.</span></span>
            <ArrowRight className="h-4 w-4 text-muted" /></Link></li>
          {exercise && <li><Link href={`/app/frameworks/${exercise.id}${s.goalId ? `?goal=${s.goalId}` : ""}`} className="flex items-center gap-4 px-5 py-4 hover:bg-surface">
            <Dumbbell className="h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} />
            <span className="flex-1"><span className="block">{exercise.name}</span><span className="text-[13px] text-muted">{exercise.description} {exercise.minutes} min.</span></span>
            <ArrowRight className="h-4 w-4 text-muted" /></Link></li>}
        </ul>
      </Section>

      {(reviews.some((r) => r.status === "completed") || spars.length > 0) && (
        <Section title="Done on this">
          <ul className="divide-y divide-line rounded-2xl border border-line text-[14px]">
            {reviews.filter((r) => r.status === "completed").map((r) => (
              <li key={r.id}><Link href={`/app/situations/${id}/review?r=${r.id}`} className="flex justify-between px-5 py-3.5 hover:bg-surface"><span>Guided review</span><span className="text-muted">Completed</span></Link></li>
            ))}
            {spars.map((x) => (
              <li key={x.id}><Link href={`/app/situations/${id}/spar?s=${x.id}`} className="flex justify-between px-5 py-3.5 hover:bg-surface"><span>Practiced with {x.counterpartName}</span><span className="text-muted">{x.status === "completed" ? "Plan ready" : `Round ${Math.max(1, x.rounds.length)} of ${x.totalRounds}`}</span></Link></li>
            ))}
          </ul>
        </Section>
      )}

      <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-line pt-6">
        {isNew && <Link href="/app" className="btn-gold mr-auto">Done</Link>}
        {s.status === "active"
          ? <button className="btn-ghost text-[14px]" onClick={() => db().situations.update(id, { status: "resolved", updatedAt: now() })}>Mark as handled</button>
          : <button className="btn-ghost text-[14px]" onClick={() => db().situations.update(id, { status: "active", updatedAt: now() })}>Reopen</button>}
      </div>

      <Dialog open={correctOpen} onClose={() => !refining && setCorrectOpen(false)} title="What's not quite right?">
        {refining ? <Thinking lines={["Taking that on board…", "Re-reading the situation…"]} /> : (
          <div className="space-y-4">
            <p className="text-sub">What did it get wrong, or what&apos;s missing?</p>
            {s.userEdited && <p className="text-[13px] text-warn">You&apos;ve edited this situation by hand. Updating will rewrite it from your correction.</p>}
            <textarea autoFocus value={correction} onChange={(e) => setCorrection(e.target.value)} rows={4} className="input" placeholder="e.g. It's not about the relationship. I'm worried he'll leave and take the team with him." />
            {err && <ErrorNote message={err} onRetry={refine} />}
            <div className="flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setCorrectOpen(false)}>Cancel</button>
              <button className="btn-gold" disabled={!correction.trim()} onClick={refine}>Update</button>
            </div>
          </div>
        )}
      </Dialog>

      <CommitmentComposer open={move !== null} onClose={() => setMove(null)} move={move ?? ""} context={situationText(s)} situationId={id} source="capture" />
    </div>
  );
}
