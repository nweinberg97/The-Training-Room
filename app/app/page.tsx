"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, CalendarDays, Swords, Sparkles } from "lucide-react";
import { db, today } from "@/lib/db";
import { Capture } from "@/components/Capture";
import { Section, relDue, Pill } from "@/components/ui";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function greeting(name?: string) {
  const h = new Date().getHours();
  const g = h < 5 ? "Late night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return name ? `${g}, ${name}.` : `${g}.`;
}

function nextSession(day?: number) {
  if (day === undefined) return null;
  const d = new Date();
  const diff = (day - d.getDay() + 7) % 7;
  return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : DAYS[day];
}

export default function Home() {
  const data = useLiveQuery(async () => {
    const d = db();
    const t = today();
    const [profile, situations, open, proposals, inbox, spars] = await Promise.all([
      d.profiles.get("me"),
      d.situations.where("status").equals("active").reverse().sortBy("updatedAt"),
      d.commitments.where("status").equals("open").sortBy("dueDate"),
      d.memoryProposals.where("status").equals("pending").count(),
      d.captures.where("status").anyOf("inbox", "failed").count(),
      d.sparSessions.toArray(),
    ]);
    return { profile, situations, due: open.filter((c) => c.dueDate <= t), upcoming: open.filter((c) => c.dueDate > t), proposals, inbox, spars };
  }, []);
  if (!data) return null;
  const { profile, situations, due, upcoming, proposals, inbox, spars } = data;
  const session = nextSession(profile?.sessionDay);

  return (
    <div className="animate-rise">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-[28px] text-sub md:text-[32px]">{greeting(profile?.name)}</h1>
        {session && <p className="flex items-center gap-2 text-[13px] text-muted"><CalendarDays className="h-4 w-4 text-gold-deep" /> Next session: <span className="text-sub">{session}</span></p>}
      </div>

      <Capture />

      {due.length > 0 && (
        <Section title="Time to report back">
          <div className="space-y-3">
            {due.map((c) => (
              <Link key={c.id} href={`/app/commitments?report=${c.id}`} className="group flex items-center gap-4 rounded-2xl border border-gold-deep/70 bg-gold/[0.06] p-5 transition hover:border-gold">
                <span className="h-10 w-1 shrink-0 rounded-full bg-gold" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.description}</p>
                  <p className="mt-1 text-[13px] text-sub">Due {relDue(c.dueDate).toLowerCase()} · Did you make the move?</p>
                </div>
                <ArrowRight className="h-5 w-5 text-gold transition group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section title="In your corner" action={<Link href="/app/situations" className="text-[13px] text-gold hover:text-gold-hi">All situations</Link>}>
        {situations.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line px-6 py-8 text-center text-sub">Your corner is clear. Bring something in whenever you&apos;re ready.</p>
        ) : (
          <div className="space-y-3">
            {situations.slice(0, 3).map((s) => {
              const sp = spars.find((x) => x.situationId === s.id);
              return (
                <Link key={s.id} href={`/app/situations/${s.id}`} className="card group block p-5 transition hover:border-gold-deep">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-serif text-[22px] leading-tight">{s.title}</p>
                      <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-sub">{s.stuck}</p>
                    </div>
                    <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-muted transition group-hover:text-gold" />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {s.lenses.map((l) => <Pill key={l.id} tone="gold">{l.name}</Pill>)}
                    {sp && <Pill><Swords className="h-3 w-3" /> {sp.status === "completed" ? "Rehearsed" : "Spar in progress"}</Pill>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        {inbox > 0 && <Link href="/app/situations#inbox" className="mt-3 block text-[14px] text-sub hover:text-fg">{inbox} capture{inbox > 1 ? "s" : ""} waiting in your inbox →</Link>}
      </Section>

      {upcoming.length > 0 && (
        <Section title="Your moves" action={<Link href="/app/commitments" className="text-[13px] text-gold hover:text-gold-hi">All moves</Link>}>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {upcoming.slice(0, 4).map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <span className="text-[15px]">{c.description}</span>
                <span className="shrink-0 text-[13px] text-sub">{relDue(c.dueDate)}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {proposals > 0 && (
        <Link href="/app/card" className="mt-10 flex items-center gap-3 rounded-2xl border border-line p-5 text-[14px] text-sub transition hover:border-gold-deep">
          <Sparkles className="h-4 w-4 text-gold" />
          <span className="flex-1">Your corner noticed {proposals} thing{proposals > 1 ? "s" : ""} worth remembering. Nothing is saved until you approve it.</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}

      <Link href="/app/brief" className="mt-12 flex items-center justify-between border-t border-line pt-6 text-[15px] text-sub hover:text-fg">
        <span>Prepare your Walk-in Brief for {session ? `${session === "Today" || session === "Tomorrow" ? session.toLowerCase() : session}'s session` : "the next session"}</span>
        <ArrowRight className="h-4 w-4 text-gold" />
      </Link>
    </div>
  );
}
