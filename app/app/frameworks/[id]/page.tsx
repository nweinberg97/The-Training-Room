"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, CornerUpLeft, Target, Pause, Swords } from "lucide-react";
import { db, now, stamp } from "@/lib/db";
import { reflectFramework, logProgress } from "@/lib/actions";
import { AIError, CrisisSignal, lensName } from "@/lib/client";
import { AnswerBox } from "@/components/AnswerBox";
import { CommitmentComposer } from "@/components/CommitmentComposer";
import { NewGoal } from "@/components/NewGoal";
import { ErrorNote, Pill, Thinking, cx, useCrisis } from "@/components/ui";
import { frameworks } from "@/config/coach.config";
import { screenText } from "@/lib/safety";
import type { FrameworkRun } from "@/lib/types";

export default function FrameworkPage() {
  const { id } = useParams<{ id: string }>();
  const fw = frameworks.find((f) => f.id === id);
  if (!fw) return <p className="py-20 text-center text-sub">Exercise not found. <Link href="/app/frameworks" className="text-gold">All frameworks</Link></p>;
  if (fw.kind === "spar") return <SparPicker />;
  return <Runner fwId={fw.id} />;
}

function SparPicker() {
  const sits = useLiveQuery(() => db().situations.where("status").equals("active").reverse().sortBy("updatedAt"), []);
  return (
    <div className="animate-rise">
      <Link href="/app/frameworks" className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Frameworks</Link>
      <p className="label mt-10">Spar</p>
      <h1 className="h-display mt-3 text-[38px] md:text-[48px]">Which conversation?</h1>
      <p className="mt-3 text-sub">Pick the situation the conversation is about, or talk through a new one first.</p>
      <div className="mt-8 space-y-3">
        {sits?.map((s) => (
          <Link key={s.id} href={`/app/situations/${s.id}/spar`} className="card flex items-center gap-4 p-5 hover:border-gold-deep">
            <Swords className="h-5 w-5 shrink-0 text-gold-deep" /><span className="flex-1"><span className="block font-serif text-[20px]">{s.title}</span><span className="block text-[13px] text-muted">{s.stuck}</span></span>
          </Link>
        ))}
        <Link href="/app" className="btn-line w-full">Talk through a new one first</Link>
      </div>
    </div>
  );
}

function Runner({ fwId }: { fwId: string }) {
  const fw = frameworks.find((f) => f.id === fwId)!;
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
  const made = useRef(false);

  const run = useLiveQuery(async () => (runId ? (await db().frameworkRuns.get(runId)) ?? null : null), [runId]);
  const goal = useLiveQuery(async () => (run?.goalId ? (await db().goals.get(run.goalId)) ?? null : null), [run?.goalId]);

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
    await db().frameworkRuns.update(run.id, { answers: run.answers.slice(0, i), status: "in_progress", output: undefined, updatedAt: now() });
  }

  return (
    <div className="animate-rise">
      <div className="flex items-center justify-between">
        <Link href="/app/frameworks" className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Frameworks</Link>
        {run.status === "in_progress" && <Link href="/app/frameworks" className="btn-ghost text-[13px]"><Pause className="h-4 w-4" /> Pause</Link>}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-2"><Pill tone="gold">{lensName(fw.lens)}</Pill>{goal && <Link href={`/app/goals/${goal.id}`}><Pill>Goal: {goal.title}</Pill></Link>}</div>
      <h1 className="h-display mt-3 text-[34px] md:text-[42px]">{fw.name}</h1>
      <p className="mt-2 text-sub">{fw.description}</p>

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

      {busy && <div className="mt-8"><Thinking lines={["Your corner is reading your answers…", "Finding the move…"]} /></div>}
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
          <div className="card p-6">
            <h2 className="h-display text-[28px]">Make your move.</h2>
            <p className="mt-2 text-sub">{run.output.move}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button className="btn-gold" onClick={() => setComposer(true)}><Target className="h-4 w-4" /> Lock it in</button>
              {fw.id === "define-the-win" && !run.goalId && <button className="btn-line" onClick={() => setGoalOpen(true)}>Turn this into a goal</button>}
              {goal && goal.status === "active" && <button className="btn-line" onClick={() => logProgress(goal.id, Math.min(100, goal.progress + 5), `${fw.name} completed`, "framework")}>Log progress on goal</button>}
            </div>
          </div>
        </div>
      )}

      {run.output && <CommitmentComposer open={composer} onClose={() => setComposer(false)} move={run.output.move} context={`${fw.name}: ${run.output.summary}`} source="manual" />}
      <NewGoal open={goalOpen} onClose={() => setGoalOpen(false)} initial={{ title: run.answers[0], why: run.answers[1], measure: run.answers[2] }}
        onCreated={async (gid) => { await db().frameworkRuns.update(run.id, { goalId: gid }); router.push(`/app/goals/${gid}`); }} />
    </div>
  );
}
