"use client";
import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Copy, Download, Share2, RefreshCw, Check, Lock } from "lucide-react";
import { db, now, stamp } from "@/lib/db";
import { ai, AIError, compactCard, situationText } from "@/lib/client";
import type { BriefOut } from "@/lib/ai/schemas";
import { ErrorNote, PageHeader, Thinking, cx, fmtDate } from "@/components/ui";
import { coachConfig as C } from "@/config/coach.config";

async function weeklyRecords() {
  const d = db();
  const last = (await d.briefs.orderBy("createdAt").reverse().toArray())[1]; // the one before the current, if any
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const from = last && last.createdAt > since ? last.createdAt : since;
  const [sits, commits, reports, spars, reviews] = await Promise.all([
    d.situations.where("updatedAt").above(from).toArray(),
    d.commitments.toArray(),
    d.reportBacks.where("createdAt").above(from).toArray(),
    d.sparSessions.where("updatedAt").above(from).toArray(),
    d.reviews.where("updatedAt").above(from).toArray(),
  ]);
  const out: string[] = [];
  out.push("SITUATIONS:\n" + (sits.filter((s) => s.status !== "archived").map((s) => situationText(s)).join("\n---\n") || "(none)"));
  out.push("MOVES (commitments):\n" + (commits.filter((c) => c.status === "open" || c.updatedAt > from).map((c) => `- ${c.description} | due ${c.dueDate} | status ${c.status}`).join("\n") || "(none)"));
  out.push("REPORT-BACKS:\n" + (reports.map((r) => { const c = commits.find((x) => x.id === r.commitmentId); return `- "${c?.description}": ${r.outcome}. Happened: ${r.whatHappened}. Learned: ${r.whatLearned}. Next: ${r.nextStep}`; }).join("\n") || "(none)"));
  out.push("SPAR REHEARSALS:\n" + (spars.map((s) => `- With ${s.role} about: ${s.objective}. ${s.review ? `Opening line chosen: ${s.review.openingLine}` : "In progress"}`).join("\n") || "(none)"));
  out.push("CORNER REVIEWS:\n" + (reviews.filter((r) => r.conclusion).map((r) => `- ${r.conclusion}`).join("\n") || "(none)"));
  return out.join("\n\n");
}

export default function BriefPage() {
  const brief = useLiveQuery(async () => (await db().briefs.orderBy("createdAt").reverse().first()) ?? null, [], undefined);
  const profile = useLiveQuery(() => db().profiles.get("me"), []);
  const [tab, setTab] = useState<"coach" | "room">("coach");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [coachText, setCoachText] = useState("");
  const [roomText, setRoomText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (brief) { setCoachText(brief.coachVersion); setRoomText(brief.roomVersion); } }, [brief?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function generate() {
    setBusy(true); setErr(null);
    try {
      const out = await ai<BriefOut>("generateWalkInBrief", { weekly: (await weeklyRecords()).slice(0, 23000), cornerCard: await compactCard(), memberName: profile?.name ?? "" });
      const b = stamp({ coachVersion: out.coachVersion, roomVersion: out.roomVersion, generated: true });
      await db().briefs.add(b);
      setCoachText(out.coachVersion); setRoomText(out.roomVersion);
    } catch (e) {
      setErr(e instanceof AIError ? e.message : "Couldn't build the brief. Nothing was lost.");
    } finally { setBusy(false); }
  }

  async function persist(which: "coach" | "room", v: string) {
    if (which === "coach") setCoachText(v); else setRoomText(v);
    if (brief) await db().briefs.update(brief.id, { [which === "coach" ? "coachVersion" : "roomVersion"]: v, updatedAt: now() });
  }

  const text = tab === "coach" ? coachText : roomText;
  const fileName = `walk-in-brief-${tab === "coach" ? "clifford" : "room"}-${new Date().toLocaleDateString("en-CA")}`;

  async function copy() { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); }
  function download(ext: "md" | "txt") {
    const body = ext === "md" ? `# Walk-in Brief — ${tab === "coach" ? `for ${C.coach.firstName}` : "for the room"}\n\n${text}\n` : text;
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${fileName}.${ext}` });
    a.click(); URL.revokeObjectURL(url);
  }
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  if (brief === undefined) return null;

  return (
    <div className="animate-rise">
      <PageHeader label="Report" title="Walk-in Brief">
        {(brief || busy) && <button className="btn-line" onClick={generate} disabled={busy}><RefreshCw className={cx("h-4 w-4", busy && "animate-spin")} /> {brief ? "Rebuild" : "Build"}</button>}
      </PageHeader>
      <p className="-mt-6 max-w-xl text-sub">Walk into the room ready. Built only from what you&apos;ve recorded. Edit both versions. Nothing is sent anywhere until you copy or share it yourself.</p>

      {err && <div className="mt-6"><ErrorNote message={err} onRetry={generate} /></div>}

      {!brief && !busy && (
        <div className="card mt-10 p-8 text-center">
          <p className="font-serif text-2xl">Ready for the next session?</p>
          <p className="mx-auto mt-2 max-w-sm text-sub">Your corner will pull together your situations, moves and report-backs from the last two weeks.</p>
          <button className="btn-gold mt-6" onClick={generate}>Build my Walk-in Brief</button>
        </div>
      )}
      {busy && <Thinking lines={["Pulling your week together…", "Writing the version for Clifford…", "Trimming the version for the room…"]} />}

      {brief && !busy && (
        <div className="mt-10">
          <div className="flex gap-1 rounded-xl border border-line p-1" role="tablist">
            {([["coach", `For ${C.coach.firstName}`], ["room", "For the room"]] as const).map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cx("min-h-[42px] flex-1 rounded-lg text-[14px]", tab === k ? "bg-surface text-fg" : "text-muted hover:text-sub")}>{l}</button>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-[13px] text-muted">
            <Lock className="h-3.5 w-3.5" />
            {tab === "coach" ? "Private and fuller. For Clifford only, if you choose to send it." : "Short, to read aloud in under a minute. Names and sensitive details removed. Check before you share."}
          </p>
          <textarea value={text} onChange={(e) => persist(tab, e.target.value)} rows={tab === "coach" ? 18 : 8}
            className="input mt-4 resize-y font-serif text-[17px] leading-relaxed" aria-label={tab === "coach" ? "Brief for Clifford" : "Brief for the room"} />
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-gold" onClick={copy}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy"}</button>
            {canShare && <button className="btn-line" onClick={() => navigator.share({ title: "Walk-in Brief", text }).catch(() => {})}><Share2 className="h-4 w-4" /> Share</button>}
            <button className="btn-line" onClick={() => download("md")}><Download className="h-4 w-4" /> .md</button>
            <button className="btn-ghost" onClick={() => download("txt")}>.txt</button>
          </div>
          <p className="mt-6 text-[12px] text-muted">Built {fmtDate(brief.createdAt, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
        </div>
      )}
    </div>
  );
}
