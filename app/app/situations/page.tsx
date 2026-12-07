"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { processCapture } from "@/lib/actions";
import { AIError, CrisisSignal } from "@/lib/client";
import { Empty, ErrorNote, PageHeader, Pill, Section, Thinking, cx, fmtDate, useCrisis } from "@/components/ui";

export default function Situations() {
  const router = useRouter();
  const crisis = useCrisis();
  const [tab, setTab] = useState<"active" | "resolved" | "archived">("active");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<{ id: string; msg: string } | null>(null);

  const data = useLiveQuery(async () => {
    const d = db();
    const [all, inbox] = await Promise.all([
      d.situations.orderBy("updatedAt").reverse().toArray(),
      d.captures.where("status").anyOf("inbox", "failed", "draft").reverse().sortBy("createdAt"),
    ]);
    return { all, inbox };
  }, []);
  if (!data) return null;
  const list = data.all.filter((s) => s.status === tab);

  async function work(id: string) {
    setBusy(id); setErr(null);
    try {
      const { situationId } = await processCapture(id);
      router.push(`/app/situations/${situationId}?new=1`);
    } catch (e) {
      if (e instanceof CrisisSignal) crisis.show();
      else setErr({ id, msg: e instanceof AIError ? e.message : "Couldn't complete that. It's still in your inbox." });
      setBusy(null);
    }
  }

  return (
    <div className="animate-rise">
      <PageHeader label="Bring" title="Situations"><Link href="/app" className="btn-line">New capture</Link></PageHeader>

      {data.inbox.length > 0 && (
        <Section title={`Inbox · ${data.inbox.length}`} className="mt-0">
          <div id="inbox" className="space-y-3">
            {data.inbox.map((c) => (
              <div key={c.id} className="card p-5">
                <div className="flex items-center justify-between gap-3 text-[12px] text-muted">
                  <span>{fmtDate(c.createdAt, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} · {c.type === "voice" ? "Voice" : "Text"}</span>
                  {c.status === "failed" && <Pill tone="warn">Needs retry</Pill>}
                </div>
                <p className="mt-3 line-clamp-4 font-serif text-[17px] leading-relaxed">{c.text}</p>
                {busy === c.id ? <Thinking lines={["Your corner is reviewing…", "Finding what's at stake…"]} /> : (
                  <div className="mt-4 flex items-center justify-between">
                    <button aria-label="Delete capture" className="btn-ghost px-3" onClick={() => db().captures.delete(c.id)}><Trash2 className="h-4 w-4" /></button>
                    <button className="btn-gold" disabled={!!busy} onClick={() => work(c.id)}>Work through this</button>
                  </div>
                )}
                {err?.id === c.id && <div className="mt-3"><ErrorNote message={err.msg} onRetry={() => work(c.id)} /></div>}
              </div>
            ))}
          </div>
        </Section>
      )}

      <div className="mt-10 flex gap-1 rounded-xl border border-line p-1" role="tablist">
        {(["active", "resolved", "archived"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cx("min-h-[40px] flex-1 rounded-lg text-[14px] capitalize", tab === t ? "bg-surface text-fg" : "text-muted hover:text-sub")}>{t}</button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {list.length === 0 ? (
          <Empty title={tab === "active" ? "Nothing in your corner yet." : `No ${tab} situations.`} body={tab === "active" ? "Talk through what's happening and it will show up here." : undefined}
            action={tab === "active" ? <Link href="/app" className="btn-gold">Talk it out</Link> : undefined} />
        ) : list.map((s) => (
          <Link key={s.id} href={`/app/situations/${s.id}`} className="card group flex items-start justify-between gap-4 p-5 transition hover:border-gold-deep">
            <div className="min-w-0">
              <p className="text-[12px] text-muted">{fmtDate(s.createdAt)}</p>
              <p className="mt-1 font-serif text-[22px] leading-tight">{s.title}</p>
              <p className="mt-2 line-clamp-2 text-[14px] text-sub">{s.summary}</p>
            </div>
            <ArrowRight className="mt-6 h-5 w-5 shrink-0 text-muted group-hover:text-gold" />
          </Link>
        ))}
      </div>
    </div>
  );
}
