"use client";
import { db, getSettings, now, stamp, today, uid } from "./db";
import { ai, compactCard, lensName, situationText } from "./client";
import type { SituationOut, MemoryOut, CommitmentDraftOut } from "./ai/schemas";
import type { Commitment, CornerCardItem, Situation } from "./types";

export async function saveCapture(text: string, type: "voice" | "text", quick: boolean) {
  const c = stamp({ type, text, quick, status: quick ? ("inbox" as const) : ("draft" as const) });
  await db().captures.add(c);
  return c.id;
}

function toSituationFields(o: SituationOut) {
  return {
    title: o.title,
    summary: o.summary,
    stakes: o.stakes,
    stuck: o.stuck,
    possibleBlindSpot: o.possibleBlindSpot,
    lenses: o.lenses.map((l) => ({ id: l.id, name: lensName(l.id), relevance: l.relevance, question: l.question })),
    suggestedMoves: o.suggestedMoves.map((m) => ({ id: uid(), description: m.description, rationale: m.rationale })),
  };
}

/** Draft is already saved; this turns it into a Situation. Input is never lost on failure. */
export async function processCapture(captureId: string): Promise<{ situationId: string; outOfScope: boolean }> {
  const d = db();
  const cap = await d.captures.get(captureId);
  if (!cap) throw new Error("Capture not found");
  await d.captures.update(captureId, { status: "processing", updatedAt: now(), error: undefined });
  try {
    const out = await ai<SituationOut>("synthesizeSituation", { text: cap.text, cornerCard: await compactCard() }, cap.text);
    const { keepTranscripts } = await getSettings();
    const s: Situation = { ...stamp({}), ...toSituationFields(out), status: "active", captureId, transcript: keepTranscripts ? cap.text : undefined };
    await d.transaction("rw", d.situations, d.captures, async () => {
      await d.situations.add(s);
      await d.captures.update(captureId, { status: "processed", situationId: s.id, updatedAt: now(), ...(keepTranscripts ? {} : { text: "" }) });
    });
    void proposeMemory(`New situation captured.\nMember said: "${cap.text}"\nReading: ${situationText(s)}`, s.id, "situation");
    return { situationId: s.id, outOfScope: out.scope === "out_of_scope" };
  } catch (e) {
    await d.captures.update(captureId, { status: "failed", updatedAt: now(), error: (e as Error).message });
    throw e;
  }
}

export async function refineSituation(id: string, correction: string) {
  const s = await db().situations.get(id);
  if (!s) return;
  const out = await ai<SituationOut>("refineSituation", { situation: situationText(s), correction, cornerCard: await compactCard() }, correction);
  await db().situations.update(id, { ...toSituationFields(out), updatedAt: now() });
}

export async function draftCommitment(context: string, move: string) {
  try {
    return await ai<CommitmentDraftOut>("draftCommitment", { context: context.slice(0, 7000), move });
  } catch {
    return { description: move, doneDefinition: "", daysFromNow: 3 } as CommitmentDraftOut;
  }
}

export async function addCommitment(c: Omit<Commitment, "id" | "createdAt" | "updatedAt" | "status">) {
  const rec = stamp({ ...c, status: "open" as const });
  await db().commitments.add(rec);
  return rec.id;
}

export async function proposeMemory(interaction: string, sourceId: string, sourceType: CornerCardItem["sourceType"]) {
  try {
    const out = await ai<MemoryOut>("proposeMemoryUpdates", { cornerCard: await compactCard(), interaction: interaction.slice(0, 11000) });
    const existing = new Set([
      ...(await db().cornerCard.toArray()).map((i) => i.content.toLowerCase()),
      ...(await db().memoryProposals.where("status").equals("pending").toArray()).map((p) => p.content.toLowerCase()),
    ]);
    for (const p of out.proposals) {
      if (existing.has(p.content.toLowerCase())) continue;
      await db().memoryProposals.add(stamp({ ...p, sourceId, sourceType, status: "pending" as const }));
    }
  } catch {
    /* memory proposals are best-effort and never block the member */
  }
}

export function dueIn(days: number) {
  return today(days);
}
