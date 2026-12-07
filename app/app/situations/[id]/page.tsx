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
import { Dialog, ErrorNote, Pill, Section, Thinking, fmtDate, relDue, useCrisis } from "@/components/ui";
import type { Situation } from "@/lib/types";

type EditKey = "title" | "summary" | "stakes" | "stuck" | "possibleBlindSpot";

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

  async function saveEdits() {
    await db().situations.update(id, { ...draft, userEdited: true, updatedAt: now() });
    setEditing(false); setDraft({});
  }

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

  const field = (k: EditKey, label: string, accent = false) => (
    <div className={accent ? "rounded-2xl border border-gold-deep/50 bg-gold/[0.04] p-5" : "border-t border-line pt-5"}>
      <p className={accent ? "label" : "text-[12px] font-semibold uppercase tracking-label text-muted"}>{label}</p>
      {editing ? (
        <textarea value={(draft[k] as string) ?? s[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} rows={3} className="input mt-2" />
      ) : (
        <p className={accent ? "mt-2 font-serif text-[20px] italic leading-snug" : "mt-2 text-[16px] leading-relaxed"}>{s[k]}</p>
      )}
    </div>
  );

  return (
    <div className="animate-rise">
      <Link href="/app/log" className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Log</Link>

      <div className="mt-6 flex flex-wrap items-center gap-2 text-[12px] text-muted">
        <span>{fmtDate(s.createdAt, { weekday: "long", month: "long", day: "numeric" })}</span>
        {s.status !== "active" && <Pill>{s.status}</Pill>}
        {isNew && <Pill tone="gold">Your summary</Pill>}
      </div>
      {editing ? (
        <input value={draft.title ?? s.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="input mt-3 font-serif text-3xl" />
      ) : (
        <h1 className="h-display mt-3 text-[38px] md:text-[48px]">{s.title}</h1>
      )}
      {editing ? (
        <textarea value={draft.summary ?? s.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} rows={3} className="input mt-4" />
      ) : (
        <p className="mt-4 text-lg leading-relaxed text-sub">{s.summary}</p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {editing ? (
          <>
            <button className="btn-gold" onClick={saveEdits}>Save changes</button>
            <button className="btn-ghost" onClick={() => { setEditing(false); setDraft({}); }}>Cancel</button>
          </>
        ) : (
          <>
            <button className="btn-ghost text-[14px]" onClick={() => setEditing(true)}><Pencil className="h-4 w-4" /> Edit</button>
            <button className="btn-ghost text-[14px]" onClick={() => setCorrectOpen(true)}><MessageSquareWarning className="h-4 w-4" /> Not quite right?</button>
          </>
        )}
      </div>

      <div className="mt-8 space-y-5">
        {field("stakes", "What's at stake")}
        {field("stuck", "Where you're stuck")}
        {field("possibleBlindSpot", "Possible blind spot", true)}
      </div>

      {s.lenses.length > 0 && (
        <Section title="Your corner's questions">
          <div className="grid gap-3 sm:grid-cols-2">
            {s.lenses.map((l) => (
              <div key={l.id} className="card p-5">
                <Pill tone="gold">{l.name}</Pill>
                <p className="mt-4 font-serif text-[19px] leading-snug">{l.question}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">{l.relevance}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="Your next move">
        <div className="space-y-3">
          {s.suggestedMoves.map((m) => (
            <div key={m.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <p className="font-medium">{m.description}</p>
                <p className="mt-1 text-[14px] text-sub">{m.rationale}</p>
              </div>
              <button className="btn-line shrink-0 text-[14px]" onClick={() => setMove(m.description)}><Target className="h-4 w-4" /> Make this my move</button>
            </div>
          ))}
          <button className="text-[14px] text-sub hover:text-fg" onClick={() => setMove("")}>+ Write my own move</button>
        </div>
      </Section>

      <Section title="Goal">
        <label className="flex items-center gap-3 rounded-2xl border border-line px-4 py-2">
          <Flag className="h-4 w-4 shrink-0 text-gold-deep" />
          <select value={s.goalId ?? ""} onChange={(e) => db().situations.update(id, { goalId: e.target.value || undefined, updatedAt: now() })}
            className="min-h-[44px] flex-1 bg-transparent text-[15px] focus:outline-none" aria-label="Linked goal">
            <option value="">Not linked to a goal</option>
            {goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
          {linked && <Link href={`/app/goals/${linked.id}`} className="text-[13px] text-gold">Open</Link>}
        </label>
      </Section>

      <Section title="Go deeper">
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href={`/app/situations/${id}/spar${openSpar ? `?s=${openSpar.id}` : ""}`} className="group relative overflow-hidden rounded-2xl border border-gold-deep bg-gradient-to-br from-gold/[0.10] to-transparent p-6 transition hover:border-gold">
            <Swords className="h-6 w-6 text-gold" strokeWidth={1.5} />
            <p className="mt-5 font-serif text-[24px]">Spar it</p>
            <p className="mt-2 text-[14px] text-sub">Rehearse the conversation. Three rounds, notes from your corner between each.</p>
            <p className="mt-5 flex items-center gap-2 text-[14px] font-semibold text-gold">{openSpar ? "Back to the ring" : "Step in"} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></p>
          </Link>
          {suggested.map((f) => (
            <Link key={f.id} href={`/app/frameworks/${f.id}${s.goalId ? `?goal=${s.goalId}` : ""}`} className="card group p-6 transition hover:border-gold-deep">
              <Dumbbell className="h-6 w-6 text-gold" strokeWidth={1.5} />
              <p className="mt-5 font-serif text-[24px]">{f.name}</p>
              <p className="mt-2 text-[14px] text-sub">{f.description}</p>
              <p className="mt-5 flex items-center gap-2 text-[14px] font-semibold text-gold">{f.minutes} min <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></p>
            </Link>
          ))}
          {suggested.length === 0 && (
            <Link href="/app/frameworks" className="card group p-6 transition hover:border-gold-deep">
              <Dumbbell className="h-6 w-6 text-gold" strokeWidth={1.5} />
              <p className="mt-5 font-serif text-[24px]">Frameworks</p>
              <p className="mt-2 text-[14px] text-sub">Work it through one of Clifford&apos;s exercises.</p>
            </Link>
          )}
        </div>
      </Section>

      {(commitments.length > 0 || reviews.length > 0 || spars.length > 0) && (
        <Section title="History">
          <ul className="divide-y divide-line rounded-2xl border border-line text-[14px]">
            {commitments.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <span><Target className="mr-2 inline h-4 w-4 text-gold-deep" />{c.description}</span>
                <span className="shrink-0 text-muted">{c.status === "open" ? relDue(c.dueDate) : c.status.replace("_", " ")}</span>
              </li>
            ))}
            {reviews.filter((r) => r.status === "completed").map((r) => (
              <li key={r.id}><Link href={`/app/situations/${id}/review?r=${r.id}`} className="flex justify-between px-5 py-3.5 hover:bg-surface"><span><Dumbbell className="mr-2 inline h-4 w-4 text-gold-deep" />Corner Review</span><span className="text-muted">Completed</span></Link></li>
            ))}
            {spars.map((x) => (
              <li key={x.id}><Link href={`/app/situations/${id}/spar?s=${x.id}`} className="flex justify-between px-5 py-3.5 hover:bg-surface"><span><Swords className="mr-2 inline h-4 w-4 text-gold-deep" />Spar with {x.counterpartName}</span><span className="text-muted">{x.status === "completed" ? "Fight Review ready" : `Round ${Math.max(1, x.rounds.length)} of ${x.totalRounds}`}</span></Link></li>
            ))}
          </ul>
        </Section>
      )}

      {s.transcript && (
        <div className="mt-12">
          <button onClick={() => setShowTx((x) => !x)} className="flex items-center gap-2 text-[13px] text-muted hover:text-sub" aria-expanded={showTx}>
            <ChevronDown className={`h-4 w-4 transition ${showTx ? "rotate-180" : ""}`} /> What you said
          </button>
          {showTx && <p className="mt-3 border-l-2 border-line pl-4 font-serif text-[17px] italic leading-relaxed text-sub">{s.transcript}</p>}
        </div>
      )}

      <div className="mt-12 flex flex-wrap gap-2 border-t border-line pt-6">
        {s.status === "active" ? (
          <>
            <button className="btn-ghost text-[14px]" onClick={() => db().situations.update(id, { status: "resolved", updatedAt: now() })}>Mark resolved</button>
            <button className="btn-ghost text-[14px]" onClick={() => db().situations.update(id, { status: "archived", updatedAt: now() })}>Archive</button>
          </>
        ) : (
          <button className="btn-ghost text-[14px]" onClick={() => db().situations.update(id, { status: "active", updatedAt: now() })}>Move back to active</button>
        )}
      </div>

      <Dialog open={correctOpen} onClose={() => !refining && setCorrectOpen(false)} title="Set your corner straight.">
        {refining ? <Thinking lines={["Taking that on board…", "Re-reading the situation…"]} /> : (
          <div className="space-y-4">
            <p className="text-sub">What did your corner get wrong, or what&apos;s missing?</p>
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
