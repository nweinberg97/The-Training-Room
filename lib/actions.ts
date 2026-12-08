"use client";
import { dayKey, db, getSettings, now, stamp, today, uid, weekKey } from "./db";
import { ai, compactCard, lensName, situationText } from "./client";
import type { SituationOut, MemoryOut, CommitmentDraftOut, LogOut, FrameworkOut } from "./ai/schemas";
import type { Checkin, Commitment, CornerCardItem, Goal, Situation } from "./types";
import { frameworks } from "@/config/coach.config";
import { computeProgress } from "./goals";

export async function saveCapture(text: string, type: "voice" | "text", quick: boolean) {
  const c = stamp({ type, text, quick, status: quick ? ("inbox" as const) : ("draft" as const) });
  await db().captures.add(c);
  return c.id;
}

function toSituationFields(o: SituationOut) {
  return {
    title: o.title,
    points: o.points,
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
    const goals = await d.goals.where("status").equals("active").toArray();
    const out = await ai<SituationOut>("synthesizeSituation", { text: cap.text, cornerCard: await compactCard(), goals: goals.map((g) => `${g.id}: ${g.title}`).join("\n") }, cap.text);
    const { keepTranscripts } = await getSettings();
    const goalId = out.goalId && goals.some((g) => g.id === out.goalId) ? out.goalId : undefined;
    const s: Situation = { ...stamp({}), ...toSituationFields(out), status: "active", captureId, goalId, transcript: keepTranscripts ? cap.text : undefined };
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

/* ---------- goals ---------- */

export async function addGoal(g: Pick<Goal, "title" | "why" | "measure" | "targetDate"> & {
  milestones?: string[]; track?: Goal["track"]; number?: Goal["number"]; habit?: Goal["habit"];
}) {
  const pinnedCount = await db().goals.filter((x) => x.pinned && x.status === "active").count();
  const milestones = (g.milestones ?? []).filter(Boolean).map((text) => ({ id: uid(), text, done: false }));
  const rec: Goal = {
    ...stamp({}), title: g.title, why: g.why, measure: g.measure, targetDate: g.targetDate || undefined,
    progress: 0, pinned: pinnedCount < 3, status: "active", milestones,
    track: g.track ?? (milestones.length ? "milestones" : "manual"), number: g.number, habit: g.habit,
  };
  if (rec.track === "number" && rec.number) rec.progress = computeProgress(rec);
  await db().goals.add(rec);
  return rec.id;
}

export async function logProgress(goalId: string, progress: number, note: string, source: "checkin" | "manual" | "entry" | "framework" = "manual") {
  const p = Math.max(0, Math.min(100, Math.round(progress)));
  await db().transaction("rw", db().goals, db().goalUpdates, async () => {
    await db().goals.update(goalId, { progress: p, updatedAt: now(), ...(p >= 100 ? { status: "achieved" as const } : {}) });
    await db().goalUpdates.add(stamp({ goalId, progress: p, note: note.trim(), source }));
  });
}

/* ---------- check-ins ---------- */

export async function addCheckin(c: Pick<Checkin, "promptId" | "kind" | "prompt" | "answer" | "goalId">) {
  const rec = stamp({ ...c, date: today() });
  await db().checkins.add(rec);
  void proposeMemory(`Check-in. Prompt: "${c.prompt}" Answer: "${c.answer}"`, rec.id, "manual");
  return rec.id;
}

/* ---------- logs ---------- */

async function recordsBetween(fromIso: string, toIso: string) {
  const d = db();
  const inRange = (t: string) => t >= fromIso && t < toIso;
  const [caps, sits, checks, ups, goals, runs, moves, reports] = await Promise.all([
    d.captures.toArray(), d.situations.toArray(), d.checkins.toArray(), d.goalUpdates.toArray(), d.goals.toArray(),
    d.frameworkRuns.toArray(), d.commitments.toArray(), d.reportBacks.toArray(),
  ]);
  const gName = (id?: string) => goals.find((g) => g.id === id)?.title ?? "";
  const lines: string[] = [];
  for (const s of sits.filter((x) => inRange(x.createdAt))) lines.push(`[entry ${dayKey(s.createdAt)}] ${s.title}: ${s.summary}${s.goalId ? ` (goal: ${gName(s.goalId)})` : ""}`);
  for (const c of caps.filter((x) => inRange(x.createdAt) && !x.situationId && x.text)) lines.push(`[note ${dayKey(c.createdAt)}] ${c.text}`);
  for (const c of checks.filter((x) => inRange(x.createdAt))) lines.push(`[check-in ${c.date}] ${c.prompt} → ${c.answer}`);
  for (const u of ups.filter((x) => inRange(x.createdAt))) lines.push(`[progress ${dayKey(u.createdAt)}] ${gName(u.goalId)} → ${u.progress}%${u.note ? `: ${u.note}` : ""}`);
  for (const r of runs.filter((x) => x.status === "completed" && inRange(x.updatedAt))) lines.push(`[framework ${dayKey(r.updatedAt)}] ${frameworks.find((f) => f.id === r.frameworkId)?.name}: ${r.output?.summary ?? ""} Move: ${r.output?.move ?? ""}`);
  for (const m of moves.filter((x) => inRange(x.createdAt))) lines.push(`[move set ${dayKey(m.createdAt)}] ${m.description} (due ${m.dueDate})`);
  for (const r of reports.filter((x) => inRange(x.createdAt))) lines.push(`[report-back ${dayKey(r.createdAt)}] ${moves.find((m) => m.id === r.commitmentId)?.description}: ${r.outcome}. ${r.whatHappened}`);
  return lines;
}

export function periodRange(period: "day" | "week", key: string) {
  const start = new Date(key + "T00:00:00");
  const end = new Date(start);
  end.setDate(end.getDate() + (period === "day" ? 1 : 7));
  return { from: start.toISOString(), to: end.toISOString() };
}

export async function summarizePeriod(period: "day" | "week", key: string) {
  const { from, to } = periodRange(period, key);
  const lines = await recordsBetween(from, to);
  if (!lines.length) throw new Error("Nothing logged in this period yet.");
  const label = period === "day"
    ? new Date(key + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })
    : `the week of ${new Date(key + "T12:00").toLocaleDateString(undefined, { month: "long", day: "numeric" })}`;
  const out = await ai<LogOut>("summarizeLog", { period, label, records: lines.join("\n").slice(0, 19000), cornerCard: await compactCard() });
  const existing = await db().logs.where("[period+key]").equals([period, key]).first();
  const rec = { ...(existing ?? stamp({})), period, key, ...out, updatedAt: now() };
  await db().logs.put(rec);
  return rec;
}

export const thisWeek = () => weekKey();

/* ---------- frameworks ---------- */

export async function reflectFramework(runId: string) {
  const d = db();
  const run = await d.frameworkRuns.get(runId);
  const fw = frameworks.find((f) => f.id === run?.frameworkId);
  if (!run || !fw) return;
  const qa = fw.steps.map((s, i) => `Q: ${s.q}\nA: ${run.answers[i] ?? ""}`).join("\n\n");
  const out = await ai<FrameworkOut>("frameworkReflection", { name: fw.name, description: fw.description, qa, cornerCard: await compactCard(), itemsAre: fw.itemsAre ?? "" }, qa);
  await d.frameworkRuns.update(runId, { output: out, status: "completed", updatedAt: now() });
  void proposeMemory(`Completed the "${fw.name}" exercise.\n${qa}\nReflection: ${out.summary} Move: ${out.move}`, runId, "manual");
  return out;
}
