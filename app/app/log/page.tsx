"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, FileText, RefreshCw, Sparkles } from "lucide-react";
import { dayKey, db, today, weekKey } from "@/lib/db";
import { processCapture, summarizePeriod } from "@/lib/actions";
import { AIError, CrisisSignal } from "@/lib/client";
import { ErrorNote, PageHeader, Thinking, cx, useCrisis } from "@/components/ui";
import { frameworks } from "@/config/coach.config";
import type { LogSummary } from "@/lib/types";

type Item = { t: string; kind: string; text: string; href?: string; captureId?: string };

export default function Log() {
  const [tab, setTab] = useState<"day" | "week">("day");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<{ key: string; msg: string } | null>(null);
  const router = useRouter();
  const crisis = useCrisis();

  const data = useLiveQuery(async () => {
    const d = db();
    const [sits, caps, checks, ups, goals, runs, logs] = await Promise.all([
      d.situations.toArray(), d.captures.toArray(), d.checkins.toArray(), d.goalUpdates.toArray(), d.goals.toArray(), d.frameworkRuns.toArray(), d.logs.toArray(),
    ]);
    const items: Item[] = [
      ...sits.map((s) => ({ t: s.createdAt, kind: "Entry", text: s.title, href: `/app/situations/${s.id}` })),
      ...caps.filter((c) => !c.situationId && c.text && c.status !== "processing").map((c) => ({ t: c.createdAt, kind: "Note", text: c.text, captureId: c.id })),
      ...checks.map((c) => ({ t: c.createdAt, kind: "Check-in", text: c.answer })),
      ...ups.map((u) => ({ t: u.createdAt, kind: "Progress", text: `${goals.find((g) => g.id === u.goalId)?.title ?? "Goal"} → ${u.progress}%`, href: `/app/goals/${u.goalId}` })),
      ...runs.filter((r) => r.status === "completed").map((r) => ({ t: r.updatedAt, kind: "Framework", text: frameworks.find((f) => f.id === r.frameworkId)?.name ?? "Exercise", href: `/app/frameworks/${r.frameworkId}?run=${r.id}` })),
    ].sort((a, b) => b.t.localeCompare(a.t));
    return { items, logs };
  }, []);
  if (!data) return null;

  const groupKey = (iso: string) => (tab === "day" ? dayKey(iso) : weekKey(new Date(iso)));
  const groups = new Map<string, Item[]>();
  const currentKey = tab === "day" ? today() : weekKey();
  groups.set(currentKey, []);
  for (const it of data.items) {
    const k = groupKey(it.t);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(it);
  }
  const keys = [...groups.keys()].sort((a, b) => b.localeCompare(a)).slice(0, tab === "day" ? 14 : 8);
  const summaryFor = (k: string) => data.logs.find((l) => l.period === tab && l.key === k);

  async function summarize(k: string) {
    setBusy(k); setErr(null);
    try { await summarizePeriod(tab, k); }
    catch (e) { setErr({ key: k, msg: e instanceof AIError ? e.message : (e as Error).message }); }
    finally { setBusy(null); }
  }

  async function processNote(id: string) {
    setBusy(id);
    try { const { situationId } = await processCapture(id); router.push(`/app/situations/${situationId}?new=1`); }
    catch (e) { if (e instanceof CrisisSignal) crisis.show(); else setErr({ key: id, msg: e instanceof AIError ? e.message : "Couldn't summarize that. It's still here." }); setBusy(null); }
  }

  const label = (k: string) => {
    if (tab === "day") return k === today() ? "Today" : new Date(k + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    return k === weekKey() ? "This week" : `Week of ${new Date(k + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
  };

  return (
    <div className="animate-rise">
      <PageHeader label="Your rounds, on record" title="Log">
        <Link href="/app/brief" className="btn-line"><FileText className="h-4 w-4" /> Walk-in Brief</Link>
      </PageHeader>

      <div className="flex gap-1 rounded-xl border border-line p-1" role="tablist">
        {(["day", "week"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("min-h-[40px] flex-1 rounded-lg text-[14px]", tab === t ? "bg-surface text-fg" : "text-muted hover:text-sub")}>{t === "day" ? "Daily" : "Weekly"}</button>
        ))}
      </div>

      <div className="mt-8 space-y-10">
        {keys.map((k) => {
          const items = groups.get(k)!;
          const sum = summaryFor(k);
          return (
            <section key={k} aria-label={label(k)}>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-[24px]">{label(k)}</h2>
                {items.length > 0 && busy !== k && (
                  <button onClick={() => summarize(k)} className="inline-flex items-center gap-1.5 text-[13px] text-gold hover:text-gold-hi">
                    {sum ? <><RefreshCw className="h-3.5 w-3.5" /> Refresh summary</> : <><Sparkles className="h-3.5 w-3.5" /> Summarize {tab === "day" ? "day" : "week"}</>}
                  </button>
                )}
              </div>
              {busy === k && <Thinking lines={[`Reviewing your ${tab === "day" ? "day" : "week"}…`, "Pulling out the wins…"]} />}
              {err?.key === k && <div className="mt-3"><ErrorNote message={err?.msg ?? ""} onRetry={() => summarize(k)} /></div>}
              {sum && busy !== k && <SummaryCard s={sum} />}
              {items.length === 0 ? (
                <p className="mt-3 text-[14px] text-muted">Nothing yet. <Link href="/app" className="text-gold">Talk it out</Link> or check in.</p>
              ) : (
                <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
                  {items.map((it, i) => (
                    <li key={i} className="flex items-start gap-4 px-5 py-3.5">
                      <span className="w-20 shrink-0 pt-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{it.kind}</span>
                      <div className="min-w-0 flex-1">
                        {it.href ? <Link href={it.href} className="block truncate text-[15px] hover:text-gold">{it.text}</Link> : <p className="line-clamp-3 text-[15px] text-sub">{it.text}</p>}
                        {it.captureId && (busy === it.captureId ? <Thinking lines={["Summarizing…"]} /> : <button onClick={() => processNote(it.captureId!)} className="mt-1 text-[13px] text-gold">Summarize this →</button>)}
                        {err?.key === it.captureId && <p className="mt-1 text-[13px] text-bad">{err?.msg}</p>}
                      </div>
                      <span className="shrink-0 text-[12px] text-muted">{new Date(it.t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <Link href="/app/situations" className="mt-12 flex items-center justify-between border-t border-line pt-6 text-[14px] text-sub hover:text-fg">All entries <ArrowRight className="h-4 w-4" /></Link>
    </div>
  );
}

function SummaryCard({ s }: { s: LogSummary }) {
  return (
    <div className="mt-4 rounded-2xl border border-gold-deep/60 bg-gold/[0.04] p-5">
      <p className="leading-relaxed">{s.summary}</p>
      {s.wins.length > 0 && (
        <div className="mt-4"><p className="text-[12px] font-semibold uppercase tracking-label text-ok">Wins</p>
          <ul className="mt-1.5 space-y-1 text-[14px] text-sub">{s.wins.map((w, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ok" />{w}</li>)}</ul></div>
      )}
      {s.themes.length > 0 && (
        <div className="mt-4"><p className="text-[12px] font-semibold uppercase tracking-label text-muted">Themes</p>
          <ul className="mt-1.5 space-y-1 text-[14px] text-sub">{s.themes.map((w, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" />{w}</li>)}</ul></div>
      )}
      <p className="mt-4 border-t border-line pt-3 text-[14px]"><span className="font-semibold text-gold">Next focus: </span>{s.nextFocus}</p>
    </div>
  );
}
