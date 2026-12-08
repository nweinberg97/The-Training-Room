"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, BellRing, Pin, Plus } from "lucide-react";
import { db, today } from "@/lib/db";
import { Capture } from "@/components/Capture";
import { CheckinCard, ProgressBar } from "@/components/Checkin";
import { Section } from "@/components/ui";
import { MoveRow } from "@/components/MoveRow";
import { OfferNudge } from "@/components/Offers";
import { isDemo } from "@/lib/db";
import { computeProgress, statusLine } from "@/lib/goals";
import { dueCheckin, snooze } from "@/lib/reminders";
import { useEffect, useState } from "react";

function greeting(name?: string) {
  const h = new Date().getHours();
  const g = h < 5 ? "Late night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return name ? `${g}, ${name}.` : `${g}.`;
}

export default function Today() {
  const [clock, setClock] = useState(0);
  useEffect(() => { const i = setInterval(() => setClock((x) => x + 1), 60000); return () => clearInterval(i); }, []);
  const data = useLiveQuery(async () => {
    const d = db();
    const t = today();
    const [profile, goals, open, todays, recent, settings] = await Promise.all([
      d.profiles.get("me"),
      d.goals.where("status").equals("active").toArray(),
      d.commitments.where("status").equals("open").sortBy("dueDate"),
      d.checkins.where("date").equals(t).toArray(),
      d.situations.orderBy("createdAt").reverse().limit(3).toArray(),
      d.settings.get("settings"),
    ]);
    const ups = await d.goalUpdates.toArray();
    return { profile, pinned: goals.filter((g) => g.pinned), ups, moves: open.slice(0, 5), prompt: dueCheckin(settings, todays), recent };
  }, [clock]);
  const [hidden, setHidden] = useState(false);
  if (!data) return null;
  const { profile, pinned, ups, moves, prompt, recent } = data;

  return (
    <div className="animate-rise">
      <h1 className="mb-8 font-serif text-[28px] text-sub md:text-[32px]">{greeting(profile?.name)}</h1>

      <Capture />

      {prompt && !hidden && (
        <Section title="Reminder" action={<button className="text-[13px] text-muted hover:text-sub" onClick={() => { snooze(prompt); setHidden(true); }}>Later</button>}>
          <div className="relative">
            <BellRing className="absolute right-5 top-5 h-4 w-4 text-gold-deep" aria-hidden />
            <CheckinCard prompt={prompt} />
          </div>
        </Section>
      )}

      <Section title="Your goals" action={pinned.length ? <Link href="/app/goals" className="text-[13px] text-gold hover:text-gold-hi">All goals</Link> : undefined}>
        {pinned.length === 0 ? (
          <Link href="/app/goals?new=1" className="flex items-center gap-3 rounded-2xl border border-dashed border-line p-5 text-sub hover:border-gold-deep hover:text-fg">
            <Plus className="h-4 w-4 text-gold" /> Set your first goal. It stays pinned here so you can track it.
          </Link>
        ) : (
          <div className="space-y-3">
            {pinned.map((g) => (
              <Link key={g.id} href={`/app/goals/${g.id}`} className="card group block p-5 transition hover:border-gold-deep">
                <div className="flex items-start justify-between gap-4">
                  <p className="font-serif text-[20px] leading-snug"><Pin className="mr-2 inline h-3.5 w-3.5 -translate-y-0.5 text-gold-deep" />{g.title}</p>
                  <span className="shrink-0 font-semibold tabular-nums text-gold">{computeProgress(g, ups.filter((u) => u.goalId === g.id))}%</span>
                </div>
                <ProgressBar value={computeProgress(g, ups.filter((u) => u.goalId === g.id))} className="mt-4" />
                <p className="mt-2 text-[12px] text-muted">{statusLine(g, ups.filter((u) => u.goalId === g.id))}</p>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {moves.length > 0 && (
        <Section title="Your moves" action={<Link href="/app/commitments" className="text-[13px] text-gold hover:text-gold-hi">All moves</Link>}>
          <div className="divide-y divide-line rounded-2xl border border-line">{moves.map((c) => <MoveRow key={c.id} c={c} />)}</div>
          <p className="mt-2 text-[12px] text-muted">Tick a move when it&apos;s done. That&apos;s how your corner knows what happened.</p>
        </Section>
      )}

      {recent.length > 0 && (
        <Section title="Recent" action={<Link href="/app/log" className="text-[13px] text-gold hover:text-gold-hi">Your log</Link>}>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {recent.map((s) => (
              <li key={s.id}>
                <Link href={`/app/situations/${s.id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface">
                  <span className="min-w-0"><span className="block truncate text-[15px]">{s.title}</span><span className="block truncate text-[13px] text-muted">{s.summary}</span></span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {isDemo()
        ? <OfferNudge id="training-room" text="Want Clifford in your corner live, every week? The Training Room is where this all started." />
        : <OfferNudge id="course" text="Go deeper on the six phases with The Fighter's Formula course." />}
    </div>
  );
}
