"use client";
import Link from "next/link";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Check, Pencil, Plus, Sparkles, Trash2, X } from "lucide-react";
import { db, now, stamp } from "@/lib/db";
import { categoryLabel } from "@/lib/client";
import { Dialog, Field, PageHeader, Pill, Section, fmtDate } from "@/components/ui";
import type { CardCategory, CornerCardItem, MemoryProposal } from "@/lib/types";

const ORDER: CardCategory[] = ["goal", "values", "focus", "pattern", "strength", "evidence", "coach_note"];
const BLURB: Record<CardCategory, string> = {
  goal: "What you're moving toward.",
  values: "What you won't trade away to get there.",
  focus: "Where the work is right now.",
  pattern: "Things that keep showing up.",
  strength: "What to lean on.",
  evidence: "Proof you can handle hard things. Reread it when doubt hits.",
  coach_note: "Worth raising with Clifford.",
};

function sourceHref(type?: string, id?: string, sit?: string) {
  if (!id) return null;
  if (type === "situation") return `/app/situations/${id}`;
  if ((type === "review" || type === "spar") && sit) return `/app/situations/${sit}`;
  if (type === "reportBack") return "/app/commitments";
  return null;
}

export default function CornerCard() {
  const [editing, setEditing] = useState<CornerCardItem | null>(null);
  const [adding, setAdding] = useState<CardCategory | null>(null);
  const [proposalEdit, setProposalEdit] = useState<MemoryProposal | null>(null);

  const data = useLiveQuery(async () => {
    const d = db();
    const [items, proposals, reviews, spars] = await Promise.all([
      d.cornerCard.toArray(), d.memoryProposals.where("status").equals("pending").toArray(), d.reviews.toArray(), d.sparSessions.toArray(),
    ]);
    const sitFor = (type?: string, id?: string) => type === "review" ? reviews.find((r) => r.id === id)?.situationId : type === "spar" ? spars.find((s) => s.id === id)?.situationId : undefined;
    return { items, proposals, sitFor };
  }, []);
  if (!data) return null;

  async function accept(p: MemoryProposal, content = p.content, category = p.category) {
    await db().transaction("rw", db().cornerCard, db().memoryProposals, async () => {
      await db().cornerCard.add(stamp({ category, content, sourceId: p.sourceId, sourceType: p.sourceType, confirmed: true }));
      await db().memoryProposals.update(p.id, { status: "accepted", updatedAt: now() });
    });
  }

  return (
    <div className="animate-rise">
      <PageHeader label="Transparent memory" title="Your Corner Card" />
      <p className="-mt-6 max-w-xl text-sub">This is everything your corner knows about you. It uses only what&apos;s here. Edit it, delete it, or check where it came from. Nothing is added without your say.</p>

      {data.proposals.length > 0 && (
        <Section title="Your corner noticed">
          <div className="space-y-3">
            {data.proposals.map((p) => {
              const href = sourceHref(p.sourceType, p.sourceId, data.sitFor(p.sourceType, p.sourceId));
              return (
                <div key={p.id} className="rounded-2xl border border-dashed border-gold-deep p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Sparkles className="h-4 w-4 text-gold" />
                    <Pill tone="gold">{categoryLabel(p.category)}</Pill>
                    {p.tentative && <Pill>Tentative</Pill>}
                  </div>
                  <p className="mt-3 font-serif text-[19px] leading-snug">{p.content}</p>
                  <p className="mt-2 text-[13px] text-muted">Based on: &ldquo;{p.evidence}&rdquo;{href && <> · <Link className="text-gold-deep hover:text-gold" href={href}>source</Link></>}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button className="btn-gold min-h-[40px] text-[14px]" onClick={() => accept(p)}><Check className="h-4 w-4" /> Add to card</button>
                    <button className="btn-line min-h-[40px] text-[14px]" onClick={() => setProposalEdit(p)}><Pencil className="h-4 w-4" /> Edit first</button>
                    <button className="btn-ghost min-h-[40px] text-[14px]" onClick={() => db().memoryProposals.update(p.id, { status: "dismissed", updatedAt: now() })}><X className="h-4 w-4" /> Dismiss</button>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {ORDER.map((cat) => {
        const items = data.items.filter((i) => i.category === cat);
        return (
          <Section key={cat} title={categoryLabel(cat)} action={<button aria-label={`Add ${categoryLabel(cat)}`} className="text-muted hover:text-gold" onClick={() => setAdding(cat)}><Plus className="h-4 w-4" /></button>}>
            {items.length === 0 ? <p className="text-[14px] text-muted">{BLURB[cat]} Nothing here yet.</p> : (
              <ul className="divide-y divide-line rounded-2xl border border-line">
                {items.map((i) => {
                  const href = sourceHref(i.sourceType, i.sourceId, data.sitFor(i.sourceType, i.sourceId));
                  return (
                    <li key={i.id} className="group flex items-start gap-3 px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] leading-relaxed">{i.content}</p>
                        <p className="mt-1 text-[12px] text-muted">
                          {fmtDate(i.createdAt)} · {i.sourceType === "onboarding" ? "You, at setup" : i.sourceType === "manual" ? "Added by you" : "Approved by you"}
                          {href && <> · <Link href={href} className="text-gold-deep hover:text-gold">view source</Link></>}
                        </p>
                      </div>
                      <button aria-label="Edit" className="rounded-lg p-2 text-muted hover:bg-raised hover:text-fg" onClick={() => setEditing(i)}><Pencil className="h-4 w-4" /></button>
                      <button aria-label="Delete" className="rounded-lg p-2 text-muted hover:bg-raised hover:text-bad" onClick={() => db().cornerCard.delete(i.id)}><Trash2 className="h-4 w-4" /></button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        );
      })}

      <ItemDialog key={editing?.id ?? adding ?? proposalEdit?.id ?? "none"}
        open={!!editing || !!adding || !!proposalEdit}
        initial={editing?.content ?? proposalEdit?.content ?? ""}
        category={editing?.category ?? proposalEdit?.category ?? adding ?? "goal"}
        title={editing ? "Edit" : proposalEdit ? "Edit before adding" : `Add · ${adding ? categoryLabel(adding) : ""}`}
        onClose={() => { setEditing(null); setAdding(null); setProposalEdit(null); }}
        onSave={async (content, category) => {
          if (editing) await db().cornerCard.update(editing.id, { content, category, updatedAt: now() });
          else if (proposalEdit) await accept(proposalEdit, content, category);
          else await db().cornerCard.add(stamp({ category, content, sourceType: "manual" as const, confirmed: true }));
        }} />
    </div>
  );
}

function ItemDialog({ open, initial, category, title, onClose, onSave }: {
  open: boolean; initial: string; category: CardCategory; title: string; onClose: () => void; onSave: (c: string, cat: CardCategory) => Promise<void>;
}) {
  const [content, setContent] = useState(initial);
  const [cat, setCat] = useState<CardCategory>(category);
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="space-y-5">
        <Field label="Category">
          <select value={cat} onChange={(e) => setCat(e.target.value as CardCategory)} className="input">
            {ORDER.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
          </select>
        </Field>
        <Field label="What should your corner remember?"><textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} className="input" /></Field>
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-gold" disabled={!content.trim()} onClick={async () => { await onSave(content.trim(), cat); onClose(); }}>Save</button>
        </div>
      </div>
    </Dialog>
  );
}
