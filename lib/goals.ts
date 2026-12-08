"use client";
import { db, now, stamp, weekKey } from "./db";
import type { Goal, GoalUpdate } from "./types";

export const trackOf = (g: Goal) => g.track ?? (g.milestones.length ? "milestones" : "manual");

/** Habit occurrences in the week containing `ref`. */
export function habitCount(updates: GoalUpdate[], ref = new Date()) {
  const wk = weekKey(ref);
  return updates.filter((u) => u.source === "habit" && weekKey(new Date(u.createdAt)) === wk).length;
}

/** Progress is never guessed: it comes from the number, the milestones or this week's habit count. */
export function computeProgress(g: Goal, updates: GoalUpdate[] = []): number {
  const t = trackOf(g);
  const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));
  if (t === "number" && g.number) {
    const { start, target, current } = g.number;
    return target === start ? 0 : clamp(((current - start) / (target - start)) * 100);
  }
  if (t === "milestones") return g.milestones.length ? clamp((g.milestones.filter((m) => m.done).length / g.milestones.length) * 100) : 0;
  if (t === "habit" && g.habit) return clamp((habitCount(updates) / Math.max(1, g.habit.perWeek)) * 100);
  return g.progress;
}

export function fmtNum(n: number) {
  return Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/** One line that says where the goal is, in its own terms. */
export function statusLine(g: Goal, updates: GoalUpdate[] = []) {
  const t = trackOf(g);
  if (t === "number" && g.number) return `${fmtNum(g.number.current)} of ${fmtNum(g.number.target)} ${g.number.unit}`.trim();
  if (t === "milestones") return `${g.milestones.filter((m) => m.done).length} of ${g.milestones.length} milestones`;
  if (t === "habit" && g.habit) return `${habitCount(updates)} of ${g.habit.perWeek} ${g.habit.label} this week`;
  return `${g.progress}%`;
}

async function refresh(goalId: string) {
  const g = await db().goals.get(goalId);
  if (!g) return;
  const ups = await db().goalUpdates.where("goalId").equals(goalId).toArray();
  const p = computeProgress(g, ups);
  const achieved = trackOf(g) !== "habit" && p >= 100;
  await db().goals.update(goalId, { progress: p, updatedAt: now(), ...(achieved ? { status: "achieved" as const } : {}) });
}

export async function logNumber(g: Goal, value: number, note: string) {
  if (!g.number) return;
  const next = { ...g, number: { ...g.number, current: value } };
  const p = computeProgress(next);
  await db().transaction("rw", db().goals, db().goalUpdates, async () => {
    await db().goals.update(g.id, { number: next.number, updatedAt: now() });
    await db().goalUpdates.add(stamp({ goalId: g.id, progress: p, value, note: note.trim(), source: "manual" as const }));
  });
  await refresh(g.id);
}

export async function logHabit(g: Goal, note = "") {
  await db().goalUpdates.add(stamp({ goalId: g.id, progress: 0, note: note.trim() || `+1 ${g.habit?.label ?? ""}`.trim(), source: "habit" as const }));
  await refresh(g.id);
}

export async function undoHabit(g: Goal) {
  const ups = await db().goalUpdates.where("goalId").equals(g.id).filter((u) => u.source === "habit").sortBy("createdAt");
  const last = ups.at(-1);
  if (last && weekKey(new Date(last.createdAt)) === weekKey()) await db().goalUpdates.delete(last.id);
  await refresh(g.id);
}

export async function toggleMilestone(g: Goal, msId: string) {
  const milestones = g.milestones.map((m) => (m.id === msId ? { ...m, done: !m.done } : m));
  const ms = milestones.find((m) => m.id === msId)!;
  await db().goals.update(g.id, { milestones, updatedAt: now() });
  if (ms.done) await db().goalUpdates.add(stamp({ goalId: g.id, progress: computeProgress({ ...g, milestones }), note: `Milestone done: ${ms.text}`, source: "manual" as const }));
  await refresh(g.id);
}

export async function setMilestones(g: Goal, milestones: Goal["milestones"]) {
  await db().goals.update(g.id, { milestones, updatedAt: now() });
  await refresh(g.id);
}
