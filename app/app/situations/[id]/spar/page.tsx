"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Bell, Shield, Target, Swords, Flag } from "lucide-react";
import { db, now, stamp } from "@/lib/db";
import { ai, aiStream, AIError, CrisisSignal, compactCard, dialogueText, situationText } from "@/lib/client";
import { proposeMemory } from "@/lib/actions";
import type { CornerNotesOut, FightReviewOut } from "@/lib/ai/schemas";
import type { Difficulty, Situation, SparSession } from "@/lib/types";
import { coachConfig as C } from "@/config/coach.config";
import { AnswerBox } from "@/components/AnswerBox";
import { OfferNudge } from "@/components/Offers";
import { CommitmentComposer } from "@/components/CommitmentComposer";
import { ErrorNote, Field, Thinking, cx, useCrisis } from "@/components/ui";

const REPLIES_PER_ROUND = 2;

export default function SparPage() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const sid = sp.get("s");
  const prefillName = sp.get("name") ?? "";
  const [sit, setSit] = useState<Situation | null>(null);
  const [session, setSession] = useState<SparSession | null | undefined>(undefined);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      setSit((await db().situations.get(id)) ?? null);
      setSession(sid ? (await db().sparSessions.get(sid)) ?? null : null);
    })();
  }, [id, sid]);

  if (!sit || session === undefined) return <Thinking lines={["Taping up…"]} />;
  if (!session) return <Setup sit={sit} prefillName={prefillName} onStart={(s) => { setSession(s); router.replace(`/app/situations/${id}/spar?s=${s.id}`); }} />;
  return <Ring sit={sit} initial={session} />;
}

/* ---------------- Setup ---------------- */

function Setup({ sit, onStart, prefillName = "" }: { sit: Situation; onStart: (s: SparSession) => void; prefillName?: string }) {
  const [name, setName] = useState(prefillName);
  const [role, setRole] = useState<string>(C.spar.archetypes[0]);
  const [stance, setStance] = useState("");
  const [objective, setObjective] = useState("");
  const [hard, setHard] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("challenging");
  const [rounds, setRounds] = useState<number>(C.spar.defaultRounds);
  const ok = name.trim() && stance.trim() && objective.trim();

  async function start() {
    const s: SparSession = {
      ...stamp({}), situationId: sit.id, counterpartName: name.trim(), role, stance: stance.trim(), objective: objective.trim(),
      difficultyReason: hard.trim() || "It matters to both of us.", difficulty, totalRounds: rounds, rounds: [], status: "in_progress",
    };
    await db().sparSessions.add(s);
    onStart(s);
  }

  return (
    <div className="animate-rise">
      <Link href={`/app/situations/${sit.id}`} className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> {sit.title}</Link>
      <p className="label mt-10">Spar · Setup</p>
      <h1 className="h-display mt-4 text-[38px] md:text-[48px]">Who are you facing?</h1>
      <p className="mt-3 max-w-lg text-sub">Your corner plays them for three short rounds and pushes back like a real person would. Between rounds you get notes. Use a first name or just a role. Nothing leaves this machine.</p>
      {sit.summary && <p className="mt-4 max-w-lg border-l-2 border-line pl-4 text-[14px] text-muted">About: {sit.summary}</p>}

      <div className="mt-10 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Their name"><input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Daniel" /></Field>
          <Field label="Their role">
            <select value={role} onChange={(e) => setRole(e.target.value)} className="input">
              {C.spar.archetypes.map((a) => <option key={a}>{a}</option>)}
            </select>
          </Field>
        </div>
        <Field label="What's their likely position?" hint="What do they want? What are they worried about?">
          <textarea value={stance} onChange={(e) => setStance(e.target.value)} rows={2} className="input" placeholder="e.g. Proud of what he built, feels he's earned the role, worried about being pushed out" />
        </Field>
        <Field label="What do you want from this conversation?">
          <textarea value={objective} onChange={(e) => setObjective(e.target.value)} rows={2} className="input" placeholder="e.g. He understands the decision is made, and we agree on his next role" />
        </Field>
        <Field label="What makes it hard? (optional)">
          <input value={hard} onChange={(e) => setHard(e.target.value)} className="input" placeholder="e.g. He's my oldest friend in the company" />
        </Field>
        <div>
          <p className="mb-2 text-[13px] font-medium text-sub">Difficulty</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {C.spar.difficulties.map((d) => (
              <button key={d.id} onClick={() => setDifficulty(d.id as Difficulty)} aria-pressed={difficulty === d.id}
                className={cx("rounded-xl border p-4 text-left transition", difficulty === d.id ? "border-gold bg-gold/10" : "border-line hover:border-gold-deep")}>
                <p className={cx("font-semibold", difficulty === d.id && "text-gold")}>{d.name}</p>
                <p className="mt-1 text-[13px] text-sub">{d.line}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-[13px] font-medium text-sub">Rounds</p>
          {[2, 3, 4].map((n) => (
            <button key={n} onClick={() => setRounds(n)} aria-pressed={rounds === n} className={cx("h-11 w-11 rounded-xl border", rounds === n ? "border-gold text-gold" : "border-line text-sub")}>{n}</button>
          ))}
        </div>
      </div>
      <button className="btn-gold mt-10 w-full sm:w-auto" disabled={!ok} onClick={start}><Swords className="h-4 w-4" /> Step into the ring</button>
    </div>
  );
}

/* ---------------- Ring ---------------- */

function Ring({ sit, initial }: { sit: Situation; initial: SparSession }) {
  const crisis = useCrisis();
  const [sp, setSp] = useState<SparSession>(initial);
  const [streaming, setStreaming] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState<null | "counter" | "notes" | "review">(null);
  const [err, setErr] = useState<{ msg: string; retry: () => void } | null>(null);
  const [composer, setComposer] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const booted = useRef(false);

  const save = useCallback(async (next: SparSession) => {
    const n = { ...next, updatedAt: now() };
    await db().sparSessions.put(n);
    setSp(n);
    return n;
  }, []);

  const handleErr = useCallback((e: unknown, retry: () => void) => {
    if (e instanceof CrisisSignal) { crisis.show(); return; }
    setErr({ msg: e instanceof AIError ? e.message : "Your counterpart went quiet. Your words are saved.", retry });
  }, [crisis]);

  const counterpartTurn = useCallback(async (cur: SparSession) => {
    setBusy("counter"); setErr(null); setStreaming("");
    const round = cur.rounds.at(-1)!;
    try {
      const text = await aiStream("sparCounterpartTurn", {
        counterpart: cur.counterpartName, role: cur.role, stance: cur.stance, objective: cur.objective, difficultyReason: cur.difficultyReason,
        difficulty: cur.difficulty, dialogue: dialogueText(cur), round: round.roundNumber, totalRounds: cur.totalRounds,
      }, (t) => setStreaming(t), round.exchanges.at(-1)?.text ?? "");
      const rounds = cur.rounds.slice(0, -1).concat({ ...round, exchanges: [...round.exchanges, { speaker: "counterpart", text: text.replace(/^["“]|["”]$/g, "") }] });
      await save({ ...cur, rounds });
    } catch (e) { handleErr(e, () => counterpartTurn(cur)); }
    finally { setStreaming(null); setBusy(null); }
  }, [save, handleErr]);

  // open round 1
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    (async () => {
      if (sp.rounds.length === 0) {
        const s = await save({ ...sp, rounds: [{ roundNumber: 1, exchanges: [] }] });
        await counterpartTurn(s);
      } else {
        const r = sp.rounds.at(-1)!;
        if (!r.notes && (r.exchanges.length === 0 || r.exchanges.at(-1)!.speaker === "member") && memberCount(r) < REPLIES_PER_ROUND) await counterpartTurn(sp);
      }
    })();
  }, [sp, save, counterpartTurn]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [sp.rounds, streaming, busy]);

  const round = sp.rounds.at(-1);
  const memberCount = (r: SparSession["rounds"][number]) => r.exchanges.filter((e) => e.speaker === "member").length;
  const roundOver = round && (round.notes || memberCount(round) >= REPLIES_PER_ROUND);

  async function reply() {
    if (!round) return;
    const text = answer.trim();
    const rounds = sp.rounds.slice(0, -1).concat({ ...round, exchanges: [...round.exchanges, { speaker: "member", text }] });
    const s = await save({ ...sp, rounds });
    setAnswer("");
    if (memberCount(rounds.at(-1)!) >= REPLIES_PER_ROUND) await endRound(s);
    else await counterpartTurn(s);
  }

  async function endRound(cur: SparSession) {
    const r = cur.rounds.at(-1)!;
    setBusy("notes"); setErr(null);
    try {
      const notes = await ai<CornerNotesOut>("sparCornerNotes", {
        situation: situationText(sit), objective: cur.objective, round: r.roundNumber,
        roundDialogue: r.exchanges.map((e) => `${e.speaker === "member" ? "MEMBER" : cur.counterpartName.toUpperCase()}: ${e.text}`).join("\n"),
      });
      await save({ ...cur, rounds: cur.rounds.slice(0, -1).concat({ ...r, notes }) });
    } catch (e) { handleErr(e, () => endRound(cur)); }
    finally { setBusy(null); }
  }

  async function nextRound() {
    const s = await save({ ...sp, rounds: [...sp.rounds, { roundNumber: sp.rounds.length + 1, exchanges: [] }] });
    await counterpartTurn(s);
  }

  async function fightReview() {
    setBusy("review"); setErr(null);
    try {
      const notes = sp.rounds.map((r) => r.notes ? `Round ${r.roundNumber}: landed: ${r.notes.whatLanded} | leaked: ${r.notes.whatLeaked} | try: ${r.notes.tryNext}` : "").join("\n");
      const review = await ai<FightReviewOut>("sparFightReview", { situation: situationText(sit), objective: sp.objective, dialogue: dialogueText(sp), notes, cornerCard: await compactCard() });
      const done = await save({ ...sp, review, status: "completed" });
      void proposeMemory(`Spar rehearsal with ${sp.counterpartName} (${sp.role}) about "${sit.title}".\n${dialogueText(done)}\nNotes:\n${notes}`, done.id, "spar");
    } catch (e) { handleErr(e, fightReview); }
    finally { setBusy(null); }
  }

  const lastRound = round?.roundNumber === sp.totalRounds;

  return (
    <div className="-mx-5 -mt-6 min-h-[80vh] bg-[radial-gradient(ellipse_at_top,rgba(233,185,73,0.07),transparent_60%)] px-5 pt-6 md:-mx-10 md:-mt-12 md:px-10 md:pt-12">
      <div className="flex items-center justify-between">
        <Link href={`/app/situations/${sit.id}`} className="inline-flex items-center gap-2 text-[14px] text-sub hover:text-fg"><ArrowLeft className="h-4 w-4" /> Leave the ring</Link>
        <span className="text-[11px] font-semibold uppercase tracking-label text-muted">Spar session</span>
      </div>

      {/* Tale of the tape */}
      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-[13px]">
        <div className="bg-surface p-4">
          <p className="text-[11px] uppercase tracking-label text-muted">Across from you</p>
          <p className="mt-1 font-serif text-[20px] text-fg">{sp.counterpartName}</p>
          <p className="text-sub">{sp.role} · {C.spar.difficulties.find((d) => d.id === sp.difficulty)?.name}</p>
        </div>
        <div className="bg-surface p-4">
          <p className="text-[11px] uppercase tracking-label text-gold">Your objective</p>
          <p className="mt-1 leading-snug text-sub">{sp.objective}</p>
        </div>
      </div>

      {sp.rounds.map((r) => (
        <section key={r.roundNumber} className="mt-12" aria-label={`Round ${r.roundNumber}`}>
          <div className="flex items-center gap-4">
            <span className="h-px flex-1 bg-line" />
            <span className="animate-bell font-semibold uppercase text-gold" style={{ letterSpacing: "0.2em" }}>Round {r.roundNumber} <span className="text-muted">of {sp.totalRounds}</span></span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="mt-8 space-y-6">
            {r.exchanges.map((e, i) => <Line key={i} speaker={e.speaker} name={sp.counterpartName} text={e.text} />)}
            {streaming !== null && r === round && <Line speaker="counterpart" name={sp.counterpartName} text={streaming || "…"} live />}
          </div>
          {r.notes && <Notes n={r.notes} round={r.roundNumber} />}
        </section>
      ))}

      <div ref={bottom} className="pb-10 pt-8">
        {err && <ErrorNote message={err.msg} onRetry={err.retry} />}
        {busy === "notes" && <Thinking lines={["Back to the stool…", "Your corner is reviewing the round…"]} />}
        {busy === "review" && <Thinking lines={["Writing your Fight Review…", "Picking your opening line…"]} />}

        {!busy && !err && sp.status === "in_progress" && round && !roundOver && round.exchanges.at(-1)?.speaker === "counterpart" && (
          <div className="animate-rise">
            <AnswerBox value={answer} onChange={setAnswer} onSubmit={reply} placeholder={`Your response to ${sp.counterpartName}…`} submitLabel="Say it" rows={3} />
            {memberCount(round) >= 1 && <button className="mt-3 text-[13px] text-muted hover:text-sub" onClick={() => endRound(sp)}><Bell className="mr-1 inline h-3.5 w-3.5" />End the round now</button>}
          </div>
        )}

        {!busy && sp.status === "in_progress" && round?.notes && (
          lastRound
            ? <button className="btn-gold w-full sm:w-auto" onClick={fightReview}><Flag className="h-4 w-4" /> Get your Fight Review</button>
            : <button className="btn-gold w-full sm:w-auto" onClick={nextRound}><Bell className="h-4 w-4" /> Enter round {round.roundNumber + 1}</button>
        )}

        {sp.review && <FightReviewView r={sp.review} onCommit={() => setComposer(true)} />}
      </div>

      {sp.review && (
        <CommitmentComposer open={composer} onClose={() => setComposer(false)} move={sp.review.commitmentSuggestion}
          context={`${situationText(sit)}\nOpening line: ${sp.review.openingLine}`} situationId={sit.id} source="spar" />
      )}
    </div>
  );
}

function Line({ speaker, name, text, live }: { speaker: "member" | "counterpart"; name: string; text: string; live?: boolean }) {
  if (speaker === "counterpart") {
    return (
      <div className="max-w-[90%] animate-rise border-l-2 border-line pl-4">
        <p className="text-[11px] uppercase tracking-label text-muted">{name}</p>
        <p className={cx("mt-1.5 font-serif text-[21px] leading-snug", live && "after:ml-0.5 after:inline-block after:h-5 after:w-[2px] after:animate-pulse after:bg-gold after:align-middle")}>{text}</p>
      </div>
    );
  }
  return (
    <div className="ml-auto max-w-[90%] animate-rise border-r-2 border-gold-deep pr-4 text-right">
      <p className="text-[11px] uppercase tracking-label text-muted">You</p>
      <p className="mt-1.5 text-[16px] leading-relaxed text-sub">{text}</p>
    </div>
  );
}

function Notes({ n, round }: { n: CornerNotesOut; round: number }) {
  return (
    <aside className="animate-rise mt-10 rounded-2xl border border-gold-deep bg-ink p-6" aria-label={`Corner notes after round ${round}`}>
      <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-gold" /><p className="label">Your corner · after round {round}</p></div>
      <dl className="mt-5 space-y-4">
        <div><dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ok">What landed</dt><dd className="mt-1 leading-relaxed">{n.whatLanded}</dd></div>
        <div><dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-bad">What leaked</dt><dd className="mt-1 leading-relaxed">{n.whatLeaked}</dd></div>
        <div className="rounded-xl bg-gold/[0.07] p-4"><dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-gold">Try this next</dt><dd className="mt-1 font-serif text-[18px] leading-snug">{n.tryNext}</dd></div>
      </dl>
    </aside>
  );
}

function FightReviewView({ r, onCommit }: { r: FightReviewOut; onCommit: () => void }) {
  const rows: [string, string][] = [
    ["Hold this point", r.strongestPoint],
    ["Expect", r.likelyPushback],
    ["When it comes, say", r.recommendedResponse],
    ["Avoid", r.avoid],
    ["Protect", r.protect],
  ];
  return (
    <div className="animate-rise mt-6">
      <div className="flex items-center gap-4"><span className="h-px flex-1 bg-gold-deep" /><span className="font-semibold uppercase tracking-[0.2em] text-gold">Fight Review</span><span className="h-px flex-1 bg-gold-deep" /></div>
      <div className="mt-8 rounded-2xl border border-gold-deep bg-gold/[0.05] p-6 md:p-8">
        <p className="label">Your opening line</p>
        <p className="mt-3 font-serif text-[26px] leading-snug">&ldquo;{r.openingLine}&rdquo;</p>
      </div>
      <dl className="mt-4 divide-y divide-line rounded-2xl border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 p-5 sm:grid-cols-[160px_1fr] sm:gap-6">
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">{k}</dt>
            <dd className="leading-relaxed">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 rounded-2xl border border-line p-6">
        <h3 className="h-display text-[30px]">Make your move.</h3>
        <p className="mt-2 text-sub">{r.commitmentSuggestion}</p>
        <button className="btn-gold mt-5" onClick={onCommit}><Target className="h-4 w-4" /> Lock in the real conversation</button>
        <p className="mt-4 text-[13px] text-muted">The point isn&apos;t a good conversation with an AI. It&apos;s a better one with the real person.</p>
      </div>
      <OfferNudge id="training-room" text="In The Training Room you practise conversations like this live, with Clifford and other leaders." />
    </div>
  );
}
