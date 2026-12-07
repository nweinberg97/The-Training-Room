"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Pin, Plus } from "lucide-react";
import { db, today } from "@/lib/db";
import { Capture } from "@/components/Capture";
import { CheckinCard, ProgressBar } from "@/components/Checkin";
import { Section, relDue } from "@/components/ui";
import { checkinFor } from "@/config/coach.config";

function greeting(name?: string) {
  const h = new Date().getHours();
  const g = h < 5 ? "Late night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return name ? `${g}, ${name}.` : `${g}.`;
}

export default function Today() {
  const prompt = checkinFor();
  const data = useLiveQuery(async () => {
    const d = db();
    const t = today();
    const [profile, goals, open, todays, recent] = await Promise.all([
      d.profiles.get("me"),
      d.goals.where("status").equals("active").toArray(),
      d.commitments.where("status").equals("open").sortBy("dueDate"),
      d.checkins.where("date").equals(t).toArray(),
      d.situations.orderBy("createdAt").reverse().limit(3).toArray(),
    ]);
    return { profile, pinned: goals.filter((g) => g.pinned), due: open.filter((c) => c.dueDate <= t), answered: todays.find((c) => c.promptId === prompt.id), recent };
  }, [prompt.id]);
  if (!data) return null;
  const { profile, pinned, due, answered, recent } = data;

  return (
    <div className="animate-rise">
      <h1 className="mb-8 font-serif text-[28px] text-sub md:text-[32px]">{greeting(profile?.name)}</h1>

      <Capture />

      <Section title="Check in"><CheckinCard prompt={prompt} done={answered?.answer} /></Section>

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
                  <span className="shrink-0 font-semibold tabular-nums text-gold">{g.progress}%</span>
                </div>
                <ProgressBar value={g.progress} className="mt-4" />
                {g.targetDate && <p className="mt-2 text-[12px] text-muted">Target {new Date(g.targetDate + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</p>}
              </Link>
            ))}
          </div>
        )}
      </Section>

      {due.length > 0 && (
        <Section title="Report back">
          <div className="space-y-3">
            {due.map((c) => (
              <Link key={c.id} href={`/app/commitments?report=${c.id}`} className="group flex items-center gap-4 rounded-2xl border border-gold-deep/70 bg-gold/[0.06] p-5 transition hover:border-gold">
                <span className="h-10 w-1 shrink-0 rounded-full bg-gold" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.description}</p>
                  <p className="mt-1 text-[13px] text-sub">Due {relDue(c.dueDate).toLowerCase()} · Did you make the move?</p>
                </div>
                <ArrowRight className="h-5 w-5 text-gold" />
              </Link>
            ))}
          </div>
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
    </div>
  );
}
