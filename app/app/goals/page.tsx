"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { Pin, Plus, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { addGoal } from "@/lib/actions";
import { ProgressBar } from "@/components/Checkin";
import { Empty, PageHeader, Section } from "@/components/ui";
import { NewGoal } from "@/components/NewGoal";
import type { Goal, GoalUpdate } from "@/lib/types";
import { computeProgress, statusLine } from "@/lib/goals";

export default function Goals() {
  const params = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (params.get("new") === "1") setOpen(true); }, [params]);
  const data = useLiveQuery(async () => ({ goals: await db().goals.orderBy("createdAt").reverse().toArray(), ups: await db().goalUpdates.toArray() }), []);
  if (!data) return null;
  const { goals, ups } = data;
  const active = goals.filter((g) => g.status === "active").sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const done = goals.filter((g) => g.status !== "active");

  return (
    <div className="animate-rise">
      <PageHeader label="What you're moving toward" title="Goals"><button className="btn-gold" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New goal</button></PageHeader>

      {active.length === 0 ? (
        <Empty title="No goals yet." body="Set an audacious goal and choose how to track it: a number, milestones, or a weekly habit. Not sure what it is yet? Start with Define the Win."
          action={<div className="flex flex-wrap justify-center gap-2"><button className="btn-gold" onClick={() => setOpen(true)}>Set a goal</button><Link href="/app/frameworks/define-the-win" className="btn-line">Define the Win</Link></div>} />
      ) : (
        <div className="space-y-3">{active.map((g) => <GoalRow key={g.id} g={g} ups={ups.filter((u) => u.goalId === g.id)} />)}</div>
      )}

      {done.length > 0 && <Section title="Achieved & paused"><div className="space-y-3">{done.map((g) => <GoalRow key={g.id} g={g} ups={ups.filter((u) => u.goalId === g.id)} />)}</div></Section>}

      <Link href="/app/frameworks/define-the-win" className="mt-10 flex items-start gap-3 rounded-2xl border border-line p-5 text-[14px] text-sub hover:border-gold-deep">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>Not sure what winning looks like yet? Run <span className="text-fg">Define the Win</span> first.</span>
      </Link>

      <NewGoal open={open} onClose={() => { setOpen(false); if (params.get("new")) router.replace("/app/goals"); }} onCreated={(id) => router.push(`/app/goals/${id}`)} />
    </div>
  );
}

function GoalRow({ g, ups }: { g: Goal; ups: GoalUpdate[] }) {
  const p = computeProgress(g, ups);
  return (
    <Link href={`/app/goals/${g.id}`} className="card block p-5 transition hover:border-gold-deep">
      <div className="flex items-start justify-between gap-4">
        <p className="font-serif text-[21px] leading-snug">{g.pinned && <Pin className="mr-2 inline h-3.5 w-3.5 -translate-y-0.5 text-gold" />}{g.title}</p>
        <span className="shrink-0 font-semibold tabular-nums text-gold">{g.status === "achieved" ? "Won" : `${p}%`}</span>
      </div>
      <ProgressBar value={p} className="mt-4" />
      <p className="mt-2 text-[12px] text-muted">
        {statusLine(g, ups)}
        {g.targetDate && ` · Target ${new Date(g.targetDate + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`}
      </p>
    </Link>
  );
}
