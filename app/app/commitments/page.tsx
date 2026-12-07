"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { Plus, Pencil } from "lucide-react";
import { db, now, stamp, today } from "@/lib/db";
import { proposeMemory } from "@/lib/actions";
import { CommitmentComposer } from "@/components/CommitmentComposer";
import { Dialog, Empty, Field, PageHeader, Pill, Section, cx, fmtDate, relDue, useCrisis } from "@/components/ui";
import { screenText } from "@/lib/safety";
import type { Commitment, ReportBack } from "@/lib/types";

const OUTCOMES: { id: ReportBack["outcome"]; label: string; tone: "ok" | "gold" | "bad" | "default" }[] = [
  { id: "completed", label: "Done", tone: "ok" },
  { id: "partial", label: "Partly", tone: "gold" },
  { id: "not_completed", label: "Didn't happen", tone: "bad" },
  { id: "changed_plan", label: "Changed the plan", tone: "default" },
];
const outcomeLabel = (s: Commitment["status"]) => OUTCOMES.find((o) => o.id === s)?.label ?? "Open";
const outcomeTone = (s: Commitment["status"]) => OUTCOMES.find((o) => o.id === s)?.tone ?? "default";

export default function Commitments() {
  const params = useSearchParams();
  const router = useRouter();
  const [reportId, setReportId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [edit, setEdit] = useState<Commitment | null>(null);

  useEffect(() => { const r = params.get("report"); if (r) setReportId(r); }, [params]);

  const data = useLiveQuery(async () => {
    const d = db();
    const [all, reports, situations] = await Promise.all([d.commitments.toArray(), d.reportBacks.toArray(), d.situations.toArray()]);
    return { all, reports, situations };
  }, []);
  if (!data) return null;
  const t = today();
  const open = data.all.filter((c) => c.status === "open").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const due = open.filter((c) => c.dueDate <= t);
  const upcoming = open.filter((c) => c.dueDate > t);
  const history = data.all.filter((c) => c.status !== "open").sort((a, b) => (b.completedAt ?? b.updatedAt).localeCompare(a.completedAt ?? a.updatedAt));
  const sitTitle = (id?: string) => data.situations.find((s) => s.id === id)?.title;
  const reporting = data.all.find((c) => c.id === reportId);

  return (
    <div className="animate-rise">
      <PageHeader label="Act · Report" title="Your moves"><button className="btn-line" onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" /> New move</button></PageHeader>

      {open.length === 0 && history.length === 0 && (
        <Empty title="No moves yet." body="Every situation can end in one specific move with a date. Lock one in from a situation, a review or a spar." />
      )}

      {due.length > 0 && (
        <Section title="Needs report-back" className="mt-0">
          <div className="space-y-3">
            {due.map((c) => (
              <div key={c.id} className="rounded-2xl border border-gold-deep/70 bg-gold/[0.05] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-serif text-[20px] leading-snug">{c.description}</p>
                    <p className="mt-1 text-[13px] text-sub">Due {relDue(c.dueDate).toLowerCase()}{sitTitle(c.situationId) ? ` · ${sitTitle(c.situationId)}` : ""}</p>
                  </div>
                  <button aria-label="Edit move" className="btn-ghost px-2" onClick={() => setEdit(c)}><Pencil className="h-4 w-4" /></button>
                </div>
                <button className="btn-gold mt-4" onClick={() => setReportId(c.id)}>Report back</button>
              </div>
            ))}
          </div>
        </Section>
      )}

      {upcoming.length > 0 && (
        <Section title="Upcoming">
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {upcoming.map((c) => (
              <li key={c.id} className="flex items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px]">{c.description}</p>
                  {c.doneDefinition && <p className="mt-0.5 text-[13px] text-muted">Done: {c.doneDefinition}</p>}
                </div>
                <span className="shrink-0 text-[13px] text-sub">{relDue(c.dueDate)}</span>
                <button aria-label="Edit move" className="btn-ghost px-2" onClick={() => setEdit(c)}><Pencil className="h-4 w-4" /></button>
                <button className="shrink-0 text-[13px] font-semibold text-gold" onClick={() => setReportId(c.id)}>Report</button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {history.length > 0 && (
        <Section title="History">
          <div className="space-y-3">
            {history.map((c) => {
              const rb = data.reports.find((r) => r.commitmentId === c.id);
              return (
                <div key={c.id} className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Pill tone={outcomeTone(c.status)}>{outcomeLabel(c.status)}</Pill>
                    <span className="text-[12px] text-muted">{fmtDate(c.completedAt ?? c.updatedAt)}</span>
                  </div>
                  <p className="mt-3 text-[16px]">{c.description}</p>
                  {rb && (
                    <dl className="mt-3 space-y-1.5 border-l border-line pl-4 text-[14px] text-sub">
                      {rb.whatHappened && <div><dt className="inline text-muted">What happened: </dt><dd className="inline">{rb.whatHappened}</dd></div>}
                      {rb.whatLearned && <div><dt className="inline text-muted">Learned: </dt><dd className="inline">{rb.whatLearned}</dd></div>}
                      {rb.nextStep && <div><dt className="inline text-muted">Next: </dt><dd className="inline">{rb.nextStep}</dd></div>}
                    </dl>
                  )}
                  {c.situationId && <Link href={`/app/situations/${c.situationId}`} className="mt-3 inline-block text-[13px] text-gold-deep hover:text-gold">{sitTitle(c.situationId)}</Link>}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {reporting && <ReportDialog c={reporting} onClose={() => { setReportId(null); if (params.get("report")) router.replace("/app/commitments"); }} />}
      <CommitmentComposer open={newOpen} onClose={() => setNewOpen(false)} move="" context="" source="manual" />
      {edit && <EditDialog c={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function ReportDialog({ c, onClose }: { c: Commitment; onClose: () => void }) {
  const crisis = useCrisis();
  const [outcome, setOutcome] = useState<ReportBack["outcome"] | null>(null);
  const [happened, setHappened] = useState("");
  const [learned, setLearned] = useState("");
  const [next, setNext] = useState("");
  const [done, setDone] = useState(false);

  async function submit() {
    if (!outcome) return;
    const all = `${happened} ${learned} ${next}`;
    const rb = stamp({ commitmentId: c.id, outcome, whatHappened: happened.trim(), whatLearned: learned.trim(), nextStep: next.trim() });
    await db().transaction("rw", db().reportBacks, db().commitments, async () => {
      await db().reportBacks.add(rb);
      await db().commitments.update(c.id, { status: outcome, completedAt: now(), updatedAt: now() });
    });
    if (screenText(all) === "crisis") { onClose(); crisis.show(); return; }
    void proposeMemory(`Report-back on the move "${c.description}". Outcome: ${outcome}. What happened: ${happened}. Learned: ${learned}. Next: ${next}`, rb.id, "reportBack");
    setDone(true);
    setTimeout(onClose, 1400);
  }

  return (
    <Dialog open onClose={onClose} title="Time to report back.">
      {done ? (
        <div className="animate-rise py-8 text-center">
          <p className="font-serif text-2xl">Logged.</p>
          <p className="mt-2 text-sub">That&apos;s what the room is for. Bring it in.</p>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="font-serif text-[19px] leading-snug">{c.description}</p>
          <div>
            <p className="mb-2 text-[13px] font-medium text-sub">Did you make the move?</p>
            <div className="grid grid-cols-2 gap-2">
              {OUTCOMES.map((o) => (
                <button key={o.id} onClick={() => setOutcome(o.id)} aria-pressed={outcome === o.id}
                  className={cx("min-h-[48px] rounded-xl border text-[14px] transition", outcome === o.id ? "border-gold bg-gold/10 text-gold" : "border-line text-sub hover:border-gold-deep")}>{o.label}</button>
              ))}
            </div>
          </div>
          <Field label="What happened?"><textarea value={happened} onChange={(e) => setHappened(e.target.value)} rows={3} className="input" /></Field>
          <Field label="What did you learn?"><textarea value={learned} onChange={(e) => setLearned(e.target.value)} rows={2} className="input" /></Field>
          <Field label="What happens next?"><input value={next} onChange={(e) => setNext(e.target.value)} className="input" /></Field>
          <p className="text-[12px] text-muted">No streaks, no scores. Honest report-backs are the point.</p>
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={onClose}>Later</button>
            <button className="btn-gold" disabled={!outcome} onClick={submit}>Log it</button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

function EditDialog({ c, onClose }: { c: Commitment; onClose: () => void }) {
  const [desc, setDesc] = useState(c.description);
  const [done, setDone] = useState(c.doneDefinition);
  const [due, setDue] = useState(c.dueDate);
  return (
    <Dialog open onClose={onClose} title="Adjust the move">
      <div className="space-y-5">
        <Field label="The move"><textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className="input" /></Field>
        <Field label="Done looks like"><input value={done} onChange={(e) => setDone(e.target.value)} className="input" /></Field>
        <Field label="By"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="input" /></Field>
        <div className="flex justify-between gap-2">
          <button className="btn-ghost text-bad" onClick={async () => { await db().commitments.delete(c.id); onClose(); }}>Delete</button>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn-gold" disabled={!desc.trim()} onClick={async () => { await db().commitments.update(c.id, { description: desc.trim(), doneDefinition: done.trim(), dueDate: due, updatedAt: now() }); onClose(); }}>Save</button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
