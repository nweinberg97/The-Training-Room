"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, Check, CornerUpLeft, Target, Pause, Swords, Plus } from "lucide-react";
import { db, now, stamp, uid } from "@/lib/db";
import { reflectFramework, addGoal } from "@/lib/actions";
import { setMilestones } from "@/lib/goals";
import { AIError, CrisisSignal, lensName } from "@/lib/client";
import { AnswerBox } from "@/components/AnswerBox";
import { CommitmentComposer } from "@/components/CommitmentComposer";
import { FrameworkExample } from "@/components/FrameworkExample";
import { OfferNudge } from "@/components/Offers";
import { NewGoal } from "@/components/NewGoal";
import { ErrorNote, Field, Pill, Thinking, cx, useCrisis } from "@/components/ui";
import { frameworks, type Framework } from "@/config/coach.config";
import { screenText } from "@/lib/safety";
import type { FrameworkRun, Goal } from "@/lib/types";

export default function FrameworkPage() {
  const { id } = useParams<{ id: string }>();
  const fw = frameworks.find((f) => f.id === id);
  if (!fw) return <p className="py-20 text-center text-sub">Exercise not found. <Link href="/app/frameworks" className="text-gold">All frameworks</Link></p>;
  if (fw.kind === "spar") return <SparStart fw={fw} />;
  return <Runner fw={fw} />;
}

/* ---------------- Spar: choose or start a conversation ---------------- */

function SparStart({ fw }: { fw: Framework }) {
  const router = useRouter();
  const sits = useLiveQuery(() => db().situations.where("status").equals("active").reverse().sortBy("updatedAt"), []);
  const [example, setExample] = useState(false);
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");

  async function startNew() {
    const s = { ...stamp({}), title: `Conversation with ${name.trim()}`, summary: about.trim(), stakes: "", stuck: "", possibleBlindSpot: "", lenses: [], suggestedMoves: [], status: "active" as const };
    await db().situations.add(s);
    router.push(`/app/situations/${s.id}/spar?name=${encodeURIComponent(name.trim())}`);
  }

  return (
    <div className="animate-rise">
      <Link href="/app/frameworks" className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Frameworks</Link>
      <p className="label mt-10">Spar</p>
      <h1 className="h-display mt-3 text-[38px] md:text-[48px]">Which conversation are you putting off?</h1>
      <div className="mt-6 grid gap-3 text-[14px] text-sub sm:grid-cols-3">
        {[["1", "Tell your corner who it's with and what you want."], ["2", "They play the other person for three short rounds. Notes between each."], ["3", "You leave with your opening line, the pushback to expect, and a date."]].map(([n, t]) => (
          <div key={n} className="rounded-xl border border-line p-4"><span className="font-serif text-gold">{n}</span><p className="mt-1">{t}</p></div>
        ))}
      </div>
      <button className="mt-4 text-[14px] text-gold underline-offset-4 hover:underline" onClick={() => setExample(true)}>See an example</button>

      <div className="card mt-10 p-6">
        <p className="font-serif text-[22px]">Start a new one</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[200px_1fr]">
          <Field label="Who's it with?"><input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Daniel" /></Field>
          <Field label="What's it about?"><input value={about} onChange={(e) => setAbout(e.target.value)} className="input" placeholder="e.g. Telling him we're hiring a VP of Engineering" /></Field>
        </div>
        <button className="btn-gold mt-5" disabled={!name.trim() || !about.trim()} onClick={startNew}><Swords className="h-4 w-4" /> Set it up</button>
      </div>

      {sits && sits.length > 0 && (
        <div className="mt-10">
          <p className="text-[12px] font-semibold uppercase tracking-label text-sub">Or pick something you&apos;ve already talked through</p>
          <div className="mt-4 space-y-3">
            {sits.map((s) => (
              <Link key={s.id} href={`/app/situations/${s.id}/spar`} className="card flex items-center gap-4 p-5 hover:border-gold-deep">
                <Swords className="h-5 w-5 shrink-0 text-gold-deep" /><span className="flex-1"><span className="block font-serif text-[20px]">{s.title}</span>{s.stuck && <span className="block text-[13px] text-muted">{s.stuck}</span>}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      <FrameworkExample fw={fw} open={example} onClose={() => setExample(false)} />
    </div>
  );
}

/* ---------------- Question-by-question runner ---------------- */

function Runner({ fw }: { fw: Framework }) {
  const params = useSearchParams();
  const router = useRouter();
  const crisis = useCrisis();
  const runId = params.get("run");
  const goalParam = params.get("goal") ?? undefined;
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [composer, setComposer] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const [example, setExample] = useState(false);
  const made = useRef(false);

  const run = useLiveQuery(async () => (runId ? (await db().frameworkRuns.get(runId)) ?? null : null), [runId]);
  const goals = useLiveQuery(() => db().goals.where("status").equals("active").toArray(), []) ?? [];
  const goal = goals.find((g) => g.id === run?.goalId);

  useEffect(() => {
    if (runId || made.current) return;
    made.current = true;
    const r: FrameworkRun = { ...stamp({}), frameworkId: fw.id, answers: [], status: "in_progress", goalId: goalParam };
    db().frameworkRuns.add(r).then(() => router.replace(`/app/frameworks/${fw.id}?run=${r.id}`));
  }, [runId, fw.id, goalParam, router]);

  if (!run) return <Thinking lines={["Setting up…"]} />;
  const step = run.answers.length;
  const total = fw.steps.length;
  const current = fw.steps[step];

  async function next() {
    const a = answer.trim();
    if (!a || !run) return;
    if (screenText(a) === "crisis") { crisis.show(); return; }
    const answers = [...run.answers, a];
    await db().frameworkRuns.update(run.id, { answers, updatedAt: now() });
    setAnswer("");
    if (answers.length >= total) await reflect();
  }

  async function reflect() {
    if (!run) return;
    setBusy(true); setErr(null);
    try { await reflectFramework(run.id); }
    catch (e) { if (e instanceof CrisisSignal) crisis.show(); else setErr(e instanceof AIError ? e.message : "Your corner couldn't reflect on that. Your answers are saved."); }
    finally { setBusy(false); }
  }

  async function back(i: number) {
    if (!run) return;
    setAnswer(run.answers[i]);
    await db().frameworkRuns.update(run.id, { answers: run.answers.slice(0, i), status: "in_progress", output: undefined, applied: false, updatedAt: now() });
  }

  const markApplied = () => { if (run) void db().frameworkRuns.update(run.id, { applied: true, updatedAt: now() }); };

  return (
    <div className="animate-rise">
      <div className="flex items-center justify-between">
        <Link href="/app/frameworks" className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Frameworks</Link>
        {run.status === "in_progress" && <Link href="/app/frameworks" className="btn-ghost text-[13px]"><Pause className="h-4 w-4" /> Pause</Link>}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-2"><Pill tone="gold">{lensName(fw.lens)}</Pill>{goal && <Link href={`/app/goals/${goal.id}`}><Pill>Goal: {goal.title}</Pill></Link>}</div>
      <h1 className="h-display mt-3 text-[34px] md:text-[42px]">{fw.name}</h1>
      <p className="mt-2 text-sub">{fw.description}</p>
      {step === 0 && !run.output && (
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line px-4 py-3 text-[14px]">
          <span className="text-muted">You walk away with: <span className="text-fg">{fw.outputLabel}</span></span>
          <button className="text-gold underline-offset-4 hover:underline" onClick={() => setExample(true)}>See an example</button>
        </div>
      )}

      <div className="mt-6 flex gap-1.5" aria-label={`Question ${Math.min(step + 1, total)} of ${total}`}>
        {fw.steps.map((_, i) => <span key={i} className={cx("h-1 flex-1 rounded-full", i < step || run.status === "completed" ? "bg-gold" : i === step ? "bg-gold/40" : "bg-line")} />)}
      </div>

      {run.answers.length > 0 && (
        <ol className="mt-8 space-y-4">
          {run.answers.map((a, i) => (
            <li key={i} className="group border-l border-line pl-4">
              <p className="text-[13px] text-muted">{fw.steps[i].q}</p>
              <p className="mt-1 text-[15px] text-sub">{a}</p>
              <button onClick={() => back(i)} className="mt-1 hidden items-center gap-1 text-[12px] text-muted hover:text-gold group-hover:inline-flex focus:inline-flex"><CornerUpLeft className="h-3 w-3" /> Change</button>
            </li>
          ))}
        </ol>
      )}

      {current && !busy && (
        <div key={step} className="animate-rise mt-10">
          <p className="text-[12px] font-semibold uppercase tracking-label text-sub">Question {step + 1} of {total}</p>
          <h2 className="h-display mt-3 text-[28px] md:text-[34px]">{current.q}</h2>
          {current.hint && <p className="mt-2 text-[14px] text-muted">{current.hint}</p>}
          <div className="mt-6"><AnswerBox value={answer} onChange={setAnswer} onSubmit={next} placeholder="Speak or type" submitLabel={step + 1 === total ? "Finish" : "Next"} /></div>
        </div>
      )}

      {busy && <div className="mt-8"><Thinking lines={["Your corner is reading your answers…", "Building what you walk away with…"]} /></div>}
      {err && <div className="mt-6"><ErrorNote message={err} onRetry={reflect} /></div>}
      {!current && !run.output && !busy && !err && run.status === "in_progress" && <button className="btn-gold mt-8" onClick={reflect}>Get your corner&apos;s reflection</button>}

      {run.output && (
        <div className="animate-rise mt-12 space-y-4">
          <div className="rounded-2xl border border-gold-deep bg-gold/[0.05] p-6">
            <p className="label">What you worked out</p>
            <p className="mt-3 font-serif text-[20px] leading-snug">{run.output.summary}</p>
            <p className="mt-5 text-[12px] font-semibold uppercase tracking-label text-muted">Your corner noticed</p>
            <p className="mt-1.5 italic text-sub">{run.output.insight}</p>
          </div>
          <Takeaway fw={fw} run={run} goals={goals} onApplied={markApplied} onGoal={() => setGoalOpen(true)} onMove={() => setComposer(true)} />
          <OfferNudge id="course" text={`Go deeper on ${lensName(fw.lens)} with Clifford's Fighter's Formula course.`} />
        </div>
      )}

      {run.output && <CommitmentComposer open={composer} onClose={() => setComposer(false)} move={run.output.move} context={`${fw.name}: ${run.output.summary}`} source="manual"
        defaultDays={fw.output === "move-today" ? 0 : undefined} goalId={run.goalId} onSaved={() => { if (fw.output === "move-today") markApplied(); }} />}
      <NewGoal open={goalOpen} onClose={() => setGoalOpen(false)} initial={{ title: run.answers[0], why: run.answers[1], measure: run.answers[2] }}
        onCreated={async (gid) => { await db().frameworkRuns.update(run.id, { goalId: gid, applied: true }); router.push(`/app/goals/${gid}`); }} />
      <FrameworkExample fw={fw} open={example} onClose={() => setExample(false)} />
    </div>
  );
}

/** The concrete thing each exercise turns into. */
function Takeaway({ fw, run, goals, onApplied, onGoal, onMove }: {
  fw: Framework; run: FrameworkRun; goals: Goal[]; onApplied: () => void; onGoal: () => void; onMove: () => void;
}) {
  const out = run.output!;
  const items = out.items ?? [];
  const [target, setTarget] = useState(run.goalId ?? goals[0]?.id ?? "");
  const done = !!run.applied;

  const box = (title: string, body: React.ReactNode) => (
    <div className="card p-6">
      <p className="text-[12px] font-semibold uppercase tracking-label text-gold">{title}</p>
      {body}
    </div>
  );
  const list = (xs: string[]) => <ul className="mt-4 space-y-2">{xs.map((x) => <li key={x} className="flex gap-3 text-[15px]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{x}</li>)}</ul>;
  const moveLine = <p className="mt-4 border-t border-line pt-4 text-[15px]"><span className="font-semibold text-gold">Your move: </span>{out.move}</p>;
  const doneLine = (text: string, href?: string, link?: string) => (
    <p className="mt-5 flex items-center gap-2 text-[14px] text-ok"><Check className="h-4 w-4" /> {text}{href && <Link href={href} className="ml-1 text-gold">{link}</Link>}</p>
  );

  switch (fw.output) {
    case "goal":
      return box("You walk away with a goal", <>
        <p className="mt-3 font-serif text-[22px]">{run.answers[0]}</p>
        {moveLine}
        {done ? doneLine("Saved as a goal.", `/app/goals/${run.goalId}`, "Open it") :
          <div className="mt-5 flex flex-wrap gap-2"><button className="btn-gold" onClick={onGoal}><Plus className="h-4 w-4" /> Turn this into a goal</button><button className="btn-line" onClick={onMove}>Lock in the move</button></div>}
      </>);
    case "milestones":
      return box("You walk away with milestones", <>
        {list(items)}
        {done ? doneLine("Added to your goal.", `/app/goals/${run.goalId ?? target}`, "Open it") : (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {goals.length > 0 && <select value={target} onChange={(e) => setTarget(e.target.value)} className="input max-w-xs py-2.5" aria-label="Goal">{goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>}
            <button className="btn-gold" disabled={!items.length} onClick={async () => {
              let gid = target;
              if (!gid) gid = await addGoal({ title: run.answers[0] || fw.name, why: "", measure: `${items.length} milestones done`, targetDate: undefined, track: "milestones", milestones: items });
              else {
                const g = await db().goals.get(gid);
                if (g) {
                  await setMilestones(g, [...g.milestones, ...items.map((text) => ({ id: uid(), text, done: false }))]);
                  if (!g.track || g.track === "manual") await db().goals.update(gid, { track: "milestones" });
                }
              }
              await db().frameworkRuns.update(run.id, { goalId: gid, applied: true, updatedAt: now() });
            }}>{goals.length ? "Add to goal" : "Create a goal with these"}</button>
          </div>
        )}
        {moveLine}
      </>);
    case "move-today":
      return box("You walk away with one move for today", <>
        <p className="mt-3 font-serif text-[22px]">{out.move}</p>
        {done ? doneLine("On your list for today.", "/app", "See Today") : <button className="btn-gold mt-5" onClick={onMove}><Target className="h-4 w-4" /> Put it on today&apos;s list</button>}
      </>);
    case "evidence":
      return box("Your Evidence File", <>
        {list(items)}
        {done ? doneLine("Saved to your Evidence File.", "/app/card", "Open Corner Card") :
          <button className="btn-gold mt-5" disabled={!items.length} onClick={async () => {
            for (const content of items) await db().cornerCard.add(stamp({ category: "evidence" as const, content, sourceId: run.id, sourceType: "manual" as const, confirmed: true }));
            onApplied();
          }}>Save to my Evidence File</button>}
        {moveLine}
      </>);
    case "alignment":
      return box("Your alignment snapshot", <>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">{items.slice(0, 3).map((x) => { const [k, ...v] = x.split(":"); return <div key={x} className="rounded-xl border border-line p-4"><p className="text-[12px] font-semibold uppercase tracking-label text-muted">{k}</p><p className="mt-1.5 text-[14px]">{v.join(":").trim() || x}</p></div>; })}</div>
        {moveLine}
        <button className="btn-line mt-5" onClick={onMove}><Target className="h-4 w-4" /> Lock in the move</button>
      </>);
    case "review":
      return box("Your week on tape", <>
        {moveLine}
        <div className="mt-5 flex flex-wrap gap-2"><Link href="/app/brief" className="btn-gold">Open your Walk-in Brief</Link><Link href="/app/log" className="btn-line">See your log</Link><button className="btn-ghost" onClick={onMove}>Lock in the move</button></div>
      </>);
    default:
      return box(fw.output === "ownership" ? "What you own, and your move" : "Your reset", <>
        <p className="mt-3 font-serif text-[22px]">{out.move}</p>
        <button className="btn-gold mt-5" onClick={onMove}><Target className="h-4 w-4" /> Lock it in</button>
      </>);
  }
}
