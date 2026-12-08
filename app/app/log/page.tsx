"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, ChevronDown, FileText, RefreshCw, Sparkles } from "lucide-react";
import { dayKey, db, today, weekKey } from "@/lib/db";
import { processCapture, summarizePeriod } from "@/lib/actions";
import { AIError, CrisisSignal } from "@/lib/client";
import { ErrorNote, PageHeader, Thinking, useCrisis } from "@/components/ui";
import { frameworks } from "@/config/coach.config";
import type { LogSummary } from "@/lib/types";

/** Days shown as bullets. Anything older collapses into one summary per week. */
const RECENT_DAYS = 14;

type Line = { t: string; text: string; sub?: string[]; href?: string; captureId?: string; tag?: string };

export default function Log() {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<{ key: string; msg: string } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const router = useRouter();
  const crisis = useCrisis();

  const data = useLiveQuery(async () => {
    const d = db();
    const [sits, caps, checks, ups, goals, runs, moves, logs] = await Promise.all([
      d.situations.toArray(), d.captures.toArray(), d.checkins.toArray(), d.goalUpdates.toArray(), d.goals.toArray(),
      d.frameworkRuns.toArray(), d.commitments.toArray(), d.logs.toArray(),
    ]);
    const gName = (id: string) => goals.find((g) => g.id === id)?.title ?? "Goal";
    const lines: Line[] = [
      ...sits.map((s) => ({ t: s.createdAt, text: s.title, sub: s.points?.length ? s.points : [s.summary], href: `/app/situations/${s.id}` })),
      ...caps.filter((c) => !c.situationId && c.text && c.status !== "processing").map((c) => ({ t: c.createdAt, text: c.text, captureId: c.id, tag: "Not summarized yet" })),
      ...checks.map((c) => ({ t: c.createdAt, text: c.answer, tag: c.kind === "goal" ? "Goal check-in" : "Check-in" })),
      ...ups.filter((u) => u.note && u.source !== "habit").map((u) => ({ t: u.createdAt, text: `${gName(u.goalId)}: ${u.note}`, tag: "Progress", href: `/app/goals/${u.goalId}` })),
      ...moves.filter((m) => m.status === "completed" && m.completedAt).map((m) => ({ t: m.completedAt!, text: m.description, tag: "Done" })),
      ...runs.filter((r) => r.status === "completed").map((r) => ({ t: r.updatedAt, text: r.output?.summary ?? (frameworks.find((f) => f.id === r.frameworkId)?.name ?? "Exercise"), tag: frameworks.find((f) => f.id === r.frameworkId)?.name, href: `/app/frameworks/${r.frameworkId}?run=${r.id}` })),
    ].sort((a, b) => b.t.localeCompare(a.t));
    return { lines, logs };
  }, []);
  if (!data) return null;

  const cutoff = today(-(RECENT_DAYS - 1));
  const days = new Map<string, Line[]>([[today(), []]]);
  const weeks = new Map<string, Line[]>();
  for (const l of data.lines) {
    const dk = dayKey(l.t);
    const map = dk >= cutoff ? days : weeks;
    const k = dk >= cutoff ? dk : weekKey(new Date(l.t));
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(l);
  }
  const summaryFor = (period: "day" | "week", k: string) => data.logs.find((l) => l.period === period && l.key === k);

  async function summarize(period: "day" | "week", k: string) {
    setBusy(k); setErr(null);
    try { await summarizePeriod(period, k); }
    catch (e) { setErr({ key: k, msg: e instanceof AIError ? e.message : (e as Error).message }); }
    finally { setBusy(null); }
  }

  async function processNote(id: string) {
    setBusy(id);
    try { const { situationId } = await processCapture(id); router.push(`/app/situations/${situationId}?new=1`); }
    catch (e) { if (e instanceof CrisisSignal) crisis.show(); else setErr({ key: id, msg: e instanceof AIError ? e.message : "Couldn't summarize that. It's still here." }); setBusy(null); }
  }

  const dayLabel = (k: string) => k === today() ? "Today" : k === today(-1) ? "Yesterday" : new Date(k + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  const weekLabel = (k: string) => `Week of ${new Date(k + "T12:00").toLocaleDateString(undefined, { month: "long", day: "numeric" })}`;

  return (
    <div className="animate-rise">
      <PageHeader label="Your log" title="What you've said, in short">
        <Link href="/app/brief" className="btn-line"><FileText className="h-4 w-4" /> Prep for your session</Link>
      </PageHeader>
      <p className="-mt-4 mb-8 max-w-xl text-[14px] text-sub">The last two weeks, day by day, as bullet points. Older weeks shrink to a summary so you can keep moving. The full transcript is always one tap away.</p>

      <div className="space-y-10">
        {[...days.keys()].sort((a, b) => b.localeCompare(a)).map((k) => {
          const lines = days.get(k)!;
          const sum = summaryFor("day", k);
          return (
            <section key={k} aria-label={dayLabel(k)}>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <h2 className="font-serif text-[22px]">{dayLabel(k)}</h2>
                {lines.length > 1 && busy !== k && (
                  <button onClick={() => summarize("day", k)} className="inline-flex items-center gap-1.5 text-[13px] text-gold hover:text-gold-hi">
                    {sum ? <><RefreshCw className="h-3.5 w-3.5" /> Refresh</> : <><Sparkles className="h-3.5 w-3.5" /> Summarize day</>}
                  </button>
                )}
              </div>
              {busy === k && <Thinking lines={["Summarizing your day…"]} />}
              {err?.key === k && <div className="mt-3"><ErrorNote message={err?.msg ?? ""} onRetry={() => summarize("day", k)} /></div>}
              {sum && busy !== k && <SummaryCard s={sum} />}
              {lines.length === 0
                ? <p className="mt-3 text-[14px] text-muted">Nothing yet today. <Link href="/app" className="text-gold">Talk it out</Link>.</p>
                : <ul className="mt-4 space-y-4">{lines.map((l, i) => (
                    <li key={i}>
                      <div className="flex items-baseline gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full bg-gold" />
                        <div className="min-w-0 flex-1">
                          {l.tag && <span className="mr-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{l.tag}</span>}
                          {l.href && l.sub ? <Link href={l.href} className="font-medium hover:text-gold">{l.text}</Link>
                            : l.href ? <Link href={l.href} className="text-[15px] text-sub hover:text-fg">{l.text}</Link>
                            : <span className={l.captureId ? "line-clamp-2 text-[15px] text-sub" : "text-[15px] text-sub"}>{l.text}</span>}
                          {l.sub && <ul className="mt-1.5 space-y-1 text-[15px] text-sub">{l.sub.map((p, j) => <li key={j} className="flex gap-2"><span className="text-muted">–</span>{p}</li>)}</ul>}
                          {l.captureId && (busy === l.captureId ? <Thinking lines={["Summarizing…"]} /> : <button onClick={() => processNote(l.captureId!)} className="mt-1 block text-[13px] text-gold">Summarize this →</button>)}
                          {err?.key === l.captureId && <p className="mt-1 text-[13px] text-bad">{err?.msg}</p>}
                        </div>
                      </div>
                    </li>
                  ))}</ul>}
            </section>
          );
        })}
      </div>

      {weeks.size > 0 && (
        <>
          <p className="label mt-16">Earlier</p>
          <div className="mt-4 space-y-4">
            {[...weeks.keys()].sort((a, b) => b.localeCompare(a)).map((k) => {
              const lines = weeks.get(k)!;
              const sum = summaryFor("week", k);
              return (
                <section key={k} className="card p-5" aria-label={weekLabel(k)}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-serif text-[20px]">{weekLabel(k)}</h2>
                    {busy !== k && <button onClick={() => summarize("week", k)} className="inline-flex items-center gap-1.5 text-[13px] text-gold">{sum ? <RefreshCw className="h-3.5 w-3.5" /> : <><Sparkles className="h-3.5 w-3.5" /> Summarize week</>}</button>}
                  </div>
                  {busy === k && <Thinking lines={["Summarizing your week…"]} />}
                  {err?.key === k && <div className="mt-3"><ErrorNote message={err?.msg ?? ""} onRetry={() => summarize("week", k)} /></div>}
                  {sum ? <SummaryCard s={sum} plain /> : <p className="mt-2 text-[14px] text-muted">{lines.length} {lines.length === 1 ? "note" : "notes"} from this week.</p>}
                  <button onClick={() => setOpen(open === k ? null : k)} className="mt-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-sub" aria-expanded={open === k}>
                    <ChevronDown className={`h-3.5 w-3.5 transition ${open === k ? "rotate-180" : ""}`} /> {open === k ? "Hide" : "Show"} what you said
                  </button>
                  {open === k && <ul className="mt-3 space-y-1.5 border-l border-line pl-4 text-[14px] text-sub">{lines.map((l, i) => <li key={i}>{l.href ? <Link href={l.href} className="hover:text-fg">{l.text}</Link> : l.text}</li>)}</ul>}
                </section>
              );
            })}
          </div>
        </>
      )}

      <Link href="/app/situations" className="mt-12 flex items-center justify-between border-t border-line pt-6 text-[14px] text-sub hover:text-fg">Search everything you&apos;ve said <ArrowRight className="h-4 w-4" /></Link>
    </div>
  );
}

function SummaryCard({ s, plain }: { s: LogSummary; plain?: boolean }) {
  return (
    <div className={plain ? "mt-3" : "mt-4 rounded-2xl border border-gold-deep/60 bg-gold/[0.04] p-5"}>
      <p className="leading-relaxed">{s.summary}</p>
      {s.wins.length > 0 && <ul className="mt-3 space-y-1 text-[14px] text-sub">{s.wins.map((w, i) => <li key={i} className="flex gap-2"><span className="text-ok">✓</span>{w}</li>)}</ul>}
      <p className="mt-3 text-[14px]"><span className="font-semibold text-gold">Keep pushing on: </span>{s.nextFocus}</p>
    </div>
  );
}
