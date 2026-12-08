"use client";
import { checkins, type CheckinPrompt } from "@/config/coach.config";
import { defaultReminders } from "./db";
import type { Checkin, Settings } from "./types";

const mins = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + (m || 0); };
const SNOOZE = "tr.snooze";

/**
 * Which check-in, if any, is due right now. Check-ins are reminders at times the member sets,
 * not a permanent card: the morning one from its time until noon, the evening one from its time
 * until midnight (the weekly one replaces it on Sunday evenings).
 */
export function dueCheckin(settings: Settings | undefined, todays: Checkin[], now = new Date()): CheckinPrompt | null {
  const r = settings?.reminders ?? defaultReminders;
  if (!r.enabled) return null;
  const t = now.getHours() * 60 + now.getMinutes();
  let p: CheckinPrompt | null = null;
  if (t >= mins(r.morning) && t < 12 * 60) p = checkins.find((c) => c.kind === "morning")!;
  else if (t >= mins(r.evening)) p = now.getDay() === 0 ? checkins.find((c) => c.kind === "weekly")! : checkins.find((c) => c.kind === "evening")!;
  if (!p) return null;
  if (todays.some((c) => c.promptId === p!.id)) return null;
  try {
    const s = JSON.parse(localStorage.getItem(SNOOZE) ?? "null") as { id: string; until: number } | null;
    if (s && s.id === `${now.toLocaleDateString("en-CA")}:${p.id}` && Date.now() < s.until) return null;
  } catch { /* ignore */ }
  return p;
}

export function snooze(p: CheckinPrompt, minutes = 60) {
  try { localStorage.setItem(SNOOZE, JSON.stringify({ id: `${new Date().toLocaleDateString("en-CA")}:${p.id}`, until: Date.now() + minutes * 60000 })); } catch { /* ignore */ }
}

/** Fires a system notification once per check-in per day, while the app is open (tab or installed). */
export function notifyOnce(p: CheckinPrompt) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const key = `tr.notified:${new Date().toLocaleDateString("en-CA")}:${p.id}`;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch { return; }
  try { new Notification("The Training Room", { body: p.q, icon: "/icons/icon-192.png", tag: key }); } catch { /* ignore */ }
}
