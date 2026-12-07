"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Clock, Swords } from "lucide-react";
import { db } from "@/lib/db";
import { lensName } from "@/lib/client";
import { PageHeader, Pill } from "@/components/ui";
import { coachConfig as C, frameworks } from "@/config/coach.config";

export default function Frameworks() {
  const runs = useLiveQuery(() => db().frameworkRuns.toArray(), []) ?? [];
  const spar = frameworks.find((f) => f.kind === "spar")!;
  const rest = frameworks.filter((f) => f.kind !== "spar");
  return (
    <div className="animate-rise">
      <PageHeader label={C.methodology.name} title="Do the deep work" />
      <p className="-mt-6 max-w-xl text-sub">Clifford&apos;s exercises, one question at a time. Speak or type your answers; your corner reflects them back and helps you choose a move.</p>

      <Link href={`/app/frameworks/${spar.id}`} className="group mt-10 block rounded-2xl border border-gold-deep bg-gradient-to-br from-gold/[0.10] to-transparent p-6 transition hover:border-gold">
        <div className="flex items-center justify-between"><Swords className="h-6 w-6 text-gold" strokeWidth={1.5} /><span className="flex items-center gap-1.5 text-[12px] text-muted"><Clock className="h-3.5 w-3.5" /> {spar.minutes} min</span></div>
        <p className="mt-5 font-serif text-[26px]">{spar.name}</p>
        <p className="mt-2 text-[15px] text-sub">{spar.description}</p>
        <p className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-gold">Step in <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></p>
      </Link>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {rest.map((f) => {
          const n = runs.filter((r) => r.frameworkId === f.id && r.status === "completed").length;
          const open = runs.find((r) => r.frameworkId === f.id && r.status === "in_progress");
          return (
            <Link key={f.id} href={`/app/frameworks/${f.id}${open ? `?run=${open.id}` : ""}`} className="card group flex flex-col p-5 transition hover:border-gold-deep">
              <div className="flex items-center justify-between gap-2"><Pill tone="gold">{lensName(f.lens)}</Pill><span className="flex items-center gap-1.5 text-[12px] text-muted"><Clock className="h-3.5 w-3.5" /> {f.minutes} min</span></div>
              <p className="mt-4 font-serif text-[22px] leading-tight">{f.name}</p>
              <p className="mt-2 flex-1 text-[14px] leading-relaxed text-sub">{f.description}</p>
              <p className="mt-4 text-[12px] text-muted">{open ? "In progress · resume" : n ? `Done ${n}×` : `Use when: ${f.when.toLowerCase()}`}</p>
            </Link>
          );
        })}
      </div>
      <p className="mt-8 text-[12px] text-muted">Exercises are drafted from Clifford&apos;s public material and await his confirmation.</p>
    </div>
  );
}
