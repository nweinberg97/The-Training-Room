"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Target, CornerUpLeft } from "lucide-react";
import { db, now, stamp } from "@/lib/db";
import { ai, AIError, CrisisSignal, compactCard, lensName, situationText } from "@/lib/client";
import { proposeMemory } from "@/lib/actions";
import type { ReviewTurnOut } from "@/lib/ai/schemas";
import type { Review, Situation } from "@/lib/types";
import { AnswerBox } from "@/components/AnswerBox";
import { CommitmentComposer } from "@/components/CommitmentComposer";
import { ErrorNote, Pill, Thinking, cx, useCrisis } from "@/components/ui";

const TARGET = 7;

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  const rid = useSearchParams().get("r");
  const router = useRouter();
  const crisis = useCrisis();
  const [s, setS] = useState<Situation | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [answer, setAnswer] = useState("");
  const [thinking, setThinking] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [composer, setComposer] = useState(false);
  const started = useRef(false);

  const persist = useCallback(async (r: Review) => {
    const next = { ...r, updatedAt: now() };
    await db().reviews.put(next);
    setReview(next);
    return next;
  }, []);

  const nextTurn = useCallback(async (r: Review, sit: Situation) => {
    setThinking(true); setErr(null);
    try {
      const steps = r.steps.filter((x) => x.answer).map((x, i) => `${i + 1}. Q: ${x.question}\n   A: ${x.answer}`).join("\n");
      const out = await ai<ReviewTurnOut>("cornerReviewTurn", { situation: situationText(sit), steps, cornerCard: await compactCard(), stepCount: r.steps.filter((x) => x.answer).length },
        r.steps.at(-1)?.answer ?? "");
      if (out.isComplete || !out.question) {
        const done = await persist({ ...r, status: "completed", conclusion: out.conclusion ?? out.reflection, suggestedMove: out.suggestedMove ?? undefined });
        void proposeMemory(`Corner Review completed on "${sit.title}".\n${steps}\nConclusion: ${done.conclusion}`, done.id, "review");
      } else {
        await persist({ ...r, steps: [...r.steps, { reflection: out.reflection, question: out.question, purpose: out.purpose, lensId: out.lensId }] });
      }
    } catch (e) {
      if (e instanceof CrisisSignal) crisis.show();
      else setErr(e instanceof AIError ? e.message : "Your corner couldn't respond. Your answers are saved.");
    } finally { setThinking(false); }
  }, [crisis, persist]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const sit = await db().situations.get(id);
      if (!sit) return;
      setS(sit);
      let r = rid ? await db().reviews.get(rid) : undefined;
      if (!r) {
        r = { ...stamp({}), situationId: id, steps: [], status: "in_progress" } as Review;
        await db().reviews.add(r);
        router.replace(`/app/situations/${id}/review?r=${r.id}`);
      }
      setReview(r);
      const last = r.steps.at(-1);
      if (r.status === "in_progress" && (!last || last.answer)) await nextTurn(r, sit);
    })();
  }, [id, rid, router, nextTurn]);

  async function submit() {
    if (!review || !s) return;
    const steps = [...review.steps];
    steps[steps.length - 1] = { ...steps[steps.length - 1], answer: answer.trim() };
    const r = await persist({ ...review, steps });
    setAnswer("");
    await nextTurn(r, s);
  }

  async function goBack(i: number) {
    if (!review) return;
    const steps = review.steps.slice(0, i + 1);
    setAnswer(steps[i].answer ?? "");
    steps[i] = { ...steps[i], answer: undefined };
    await persist({ ...review, steps, status: "in_progress", conclusion: undefined, suggestedMove: undefined });
  }

  if (!s || !review) return <Thinking />;
  const answered = review.steps.filter((x) => x.answer);
  const current = review.status === "in_progress" ? review.steps.at(-1) : undefined;
  const awaiting = current && !current.answer;

  return (
    <div className="animate-rise">
      <div className="flex items-center justify-between">
        <Link href={`/app/situations/${id}`} className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> {s.title}</Link>
        {review.status === "in_progress" && <Link href={`/app/situations/${id}`} className="btn-ghost text-[13px]"><Pause className="h-4 w-4" /> Pause</Link>}
      </div>

      <p className="label mt-10">Corner Review</p>
      {/* progress */}
      <div className="mt-4 flex gap-1.5" aria-label={`Step ${Math.min(answered.length + 1, TARGET)} of about ${TARGET}`}>
        {Array.from({ length: Math.max(TARGET, review.steps.length) }).map((_, i) => (
          <span key={i} className={cx("h-1 flex-1 rounded-full transition", review.status === "completed" || i < answered.length ? "bg-gold" : i === answered.length ? "bg-gold/40" : "bg-line")} />
        ))}
      </div>

      {/* earlier answers */}
      {answered.length > 0 && (
        <ol className="mt-8 space-y-4">
          {answered.map((st, i) => (
            <li key={i} className="group border-l border-line pl-4">
              <p className="text-[13px] text-muted">{st.question}</p>
              <p className="mt-1 text-[15px] text-sub">{st.answer}</p>
              <button onClick={() => goBack(i)} className="mt-1 hidden items-center gap-1 text-[12px] text-muted hover:text-gold group-hover:inline-flex focus:inline-flex"><CornerUpLeft className="h-3 w-3" /> Change this answer</button>
            </li>
          ))}
        </ol>
      )}

      {thinking && <div className="mt-8"><Thinking lines={["Your corner is thinking…", "Choosing the next question…"]} /></div>}
      {err && <div className="mt-8"><ErrorNote message={err} onRetry={() => nextTurn(review, s)} /></div>}

      {awaiting && !thinking && (
        <div key={review.steps.length} className="animate-rise mt-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-label text-sub">{current.purpose}</span>
            {current.lensId && <Pill tone="gold">{lensName(current.lensId)}</Pill>}
          </div>
          {current.reflection && <p className="mt-4 text-[16px] leading-relaxed text-sub">{current.reflection}</p>}
          <h2 className="h-display mt-4 text-[30px] md:text-[36px]">{current.question}</h2>
          <div className="mt-8"><AnswerBox value={answer} onChange={setAnswer} onSubmit={submit} placeholder="Say it how it is." /></div>
        </div>
      )}

      {review.status === "completed" && (
        <div className="animate-rise mt-12 rounded-2xl border border-gold-deep bg-gold/[0.05] p-6 md:p-8">
          <p className="label">Where you landed</p>
          <p className="mt-4 font-serif text-[22px] leading-snug">{review.conclusion}</p>
          <h2 className="h-display mt-10 text-[34px]">Make your move.</h2>
          {review.suggestedMove && <p className="mt-3 text-sub">&ldquo;{review.suggestedMove}&rdquo;</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            <button className="btn-gold" onClick={() => setComposer(true)}><Target className="h-4 w-4" /> Lock in the move</button>
            <Link href={`/app/situations/${id}/spar`} className="btn-line">Rehearse it in Spar</Link>
          </div>
        </div>
      )}

      <CommitmentComposer open={composer} onClose={() => setComposer(false)} move={review.suggestedMove ?? ""} context={`${situationText(s)}\nReview conclusion: ${review.conclusion}`}
        situationId={id} source="review" onSaved={() => router.push(`/app/situations/${id}`)} />
    </div>
  );
}
