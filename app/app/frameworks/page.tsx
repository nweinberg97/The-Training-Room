"use client";
import Link from "next/link";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Clock, Swords } from "lucide-react";
import { db } from "@/lib/db";
import { lensName } from "@/lib/client";
import { PageHeader, Pill } from "@/components/ui";
import { FrameworkExample } from "@/components/FrameworkExample";
import { coachConfig as C, frameworks, type Framework } from "@/config/coach.config";

export default function Frameworks() {
  const runs = useLiveQuery(() => db().frameworkRuns.toArray(), []) ?? [];
  const [example, setExample] = useState<Framework | null>(null);
  const spar = frameworks.find((f) => f.kind === "spar")!;
  const rest = frameworks.filter((f) => f.kind !== "spar");
  return (
    <div className="animate-rise">
      <PageHeader label={C.methodology.name} title="Do the deep work" />
      <p className="-mt-6 max-w-xl text-sub">Short guided exercises, one question at a time. Speak or type. Each one ends with something concrete: a goal, milestones, a move for today, or your opening line.</p>
      <p className="mt-3 max-w-xl text-[13px] text-muted">Built on Clifford&apos;s six phases from his book and course (Clarity, Game Plan, Passionate Action, Unshakable Faith, Extreme Responsibility, Self-Mastery). The questions are drafted for his review.</p>

      <div className="mt-10 rounded-2xl border border-gold-deep bg-gradient-to-br from-gold/[0.10] to-transparent p-6">
        <div className="flex items-center justify-between"><Swords className="h-6 w-6 text-gold" strokeWidth={1.5} /><span className="flex items-center gap-1.5 text-[12px] text-muted"><Clock className="h-3.5 w-3.5" /> {spar.minutes} min</span></div>
        <p className="mt-5 font-serif text-[26px]">{spar.name}</p>
        <p className="mt-2 text-[15px] text-sub">Pick a conversation you keep putting off: your co-founder, a board member, a direct report. Your corner plays them for three rounds and coaches you between each.</p>
        <p className="mt-3 text-[13px] text-muted">You walk away with: <span className="text-sub">{spar.outputLabel}</span></p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={`/app/frameworks/${spar.id}`} className="btn-gold">Step in <ArrowRight className="h-4 w-4" /></Link>
          <button className="btn-ghost" onClick={() => setExample(spar)}>See an example</button>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {rest.map((f) => {
          const n = runs.filter((r) => r.frameworkId === f.id && r.status === "completed").length;
          const open = runs.find((r) => r.frameworkId === f.id && r.status === "in_progress");
          return (
            <div key={f.id} className="card flex flex-col p-5">
              <div className="flex items-center justify-between gap-2"><Pill tone="gold">{lensName(f.lens)}</Pill><span className="flex items-center gap-1.5 text-[12px] text-muted"><Clock className="h-3.5 w-3.5" /> {f.minutes} min</span></div>
              <p className="mt-4 font-serif text-[22px] leading-tight">{f.name}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-sub">{f.description}</p>
              <p className="mt-3 flex-1 text-[13px] text-muted">You walk away with: <span className="text-sub">{f.outputLabel}</span></p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <button className="text-[13px] text-sub underline-offset-4 hover:text-fg hover:underline" onClick={() => setExample(f)}>See an example</button>
                <Link href={`/app/frameworks/${f.id}${open ? `?run=${open.id}` : ""}`} className="btn-line min-h-[40px] px-4 text-[14px]">{open ? "Resume" : n ? "Run again" : "Start"}</Link>
              </div>
            </div>
          );
        })}
      </div>
      {example && <FrameworkExample fw={example} open onClose={() => setExample(null)} />}
    </div>
  );
}
