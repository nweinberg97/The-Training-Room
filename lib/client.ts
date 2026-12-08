"use client";
import { db, getSettings } from "./db";
import { screenText } from "./safety";
import type { CornerCardItem, Situation, SparSession } from "./types";
import { coachConfig as C, lensById } from "@/config/coach.config";

export class AIError extends Error {
  constructor(public code: string, message: string) { super(message); }
}
export class CrisisSignal extends Error {
  constructor() { super("crisis"); }
}

const FRIENDLY: Record<string, string> = {
  unavailable: "Your local AI isn't running right now. Your information is safe. Start the local model server (Settings → Local AI) and try again.",
  model_missing: "That model isn't installed yet. Choose an installed model in Settings → Local AI.",
  timeout: "The local model took too long. Your input is saved. Try again.",
  memory: "Your computer ran out of memory loading the model. Pick a smaller model in Settings → Local AI.",
  invalid_output: "Your corner couldn't complete that response. Your original input is saved.",
  network: "We couldn't reach the local app server. Your input is saved.",
};

async function model() {
  return (await getSettings()).model;
}

export async function ai<T>(op: string, input: Record<string, unknown>, screen = ""): Promise<T> {
  if (screen && screenText(screen) === "crisis") throw new CrisisSignal();
  let res: Response;
  try {
    res = await fetch(`/api/ai/${op}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input, model: await model() }) });
  } catch {
    throw new AIError("network", FRIENDLY.network);
  }
  const body = (await res.json().catch(() => ({}))) as { data?: T; safety?: string; error?: string; message?: string };
  if (body.safety === "crisis") throw new CrisisSignal();
  if (!res.ok || body.data === undefined) {
    const code = body.error ?? "failed";
    throw new AIError(code, FRIENDLY[code] ?? body.message ?? "Something went wrong. Your input is saved.");
  }
  return body.data;
}

export async function aiStream(op: string, input: Record<string, unknown>, onToken: (full: string) => void, screen = ""): Promise<string> {
  if (screen && screenText(screen) === "crisis") throw new CrisisSignal();
  let res: Response;
  try {
    res = await fetch(`/api/ai/${op}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input, model: await model() }) });
  } catch {
    throw new AIError("network", FRIENDLY.network);
  }
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    const body = (await res.json().catch(() => ({}))) as { safety?: string; error?: string; message?: string };
    if (body.safety === "crisis") throw new CrisisSignal();
    const code = body.error ?? "failed";
    throw new AIError(code, FRIENDLY[code] ?? body.message ?? "Something went wrong.");
  }
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += dec.decode(value, { stream: true });
    onToken(full.trimStart());
  }
  return full.trim();
}

/* ---------- context builders (send only what's needed) ---------- */

const CAT_LABEL: Record<CornerCardItem["category"], string> = {
  goal: "Audacious goal", values: "What matters most", pattern: "Pattern", strength: "Strength", evidence: "Evidence File", focus: "Current focus", coach_note: "Note for coach",
};
export const categoryLabel = (c: CornerCardItem["category"]) => CAT_LABEL[c];

export async function compactCard(): Promise<string> {
  const d = db();
  const [profile, items] = await Promise.all([d.profiles.get("me"), d.cornerCard.toArray()]);
  const lines: string[] = [];
  if (profile?.name) lines.push(`Name: ${profile.name}`);
  if (profile?.goal) lines.push(`Audacious goal: ${profile.goal}`);
  if (profile?.mattersMost?.length) lines.push(`What matters most: ${profile.mattersMost.join(", ")}`);
  for (const i of items.filter((x) => x.confirmed)) lines.push(`${CAT_LABEL[i.category]}: ${i.content}`);
  return lines.join("\n").slice(0, 5000);
}

export function situationText(s: Situation): string {
  return [
    `Title: ${s.title}`,
    `Summary: ${s.summary}`,
    `At stake: ${s.stakes}`,
    `Stuck: ${s.stuck}`,
    `Possible blind spot: ${s.possibleBlindSpot}`,
    s.lenses.length ? `Lenses: ${s.lenses.map((l) => `${l.name} (${l.question})`).join("; ")}` : "",
    s.suggestedMoves.length ? `Suggested moves: ${s.suggestedMoves.map((m) => m.description).join("; ")}` : "",
  ].filter(Boolean).join("\n").slice(0, 7000);
}

export function lensName(id: string) {
  return lensById(id)?.name ?? id.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export function dialogueText(sp: SparSession, upToRound?: number) {
  return sp.rounds
    .filter((r) => upToRound === undefined || r.roundNumber <= upToRound)
    .map((r) => `--- Round ${r.roundNumber} ---\n` + r.exchanges.map((e) => `${e.speaker === "member" ? "MEMBER" : sp.counterpartName.toUpperCase()}: ${e.text}`).join("\n"))
    .join("\n");
}

export const coach = C;
