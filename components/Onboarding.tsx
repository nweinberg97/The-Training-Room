"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { db, now, setDemo, stamp, uid } from "@/lib/db";
import { coachConfig as C } from "@/config/coach.config";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [matters, setMatters] = useState("");
  const [day, setDay] = useState<number | "">("");

  async function finish() {
    const t = now();
    const mattersMost = matters.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    await db().transaction("rw", db().profiles, db().cornerCard, db().goals, async () => {
      await db().profiles.put({ id: "me", createdAt: t, updatedAt: t, name: name.trim(), goal: goal.trim(), mattersMost, sessionDay: day === "" ? undefined : day, onboarded: true });
      if (goal.trim()) {
        await db().cornerCard.add(stamp({ category: "goal" as const, content: goal.trim(), sourceType: "onboarding" as const, confirmed: true }));
        await db().goals.add({ ...stamp({}), id: uid(), title: goal.trim(), why: "", measure: "", progress: 0, pinned: true, status: "active", milestones: [] });
      }
      for (const m of mattersMost) await db().cornerCard.add(stamp({ category: "values" as const, content: m, sourceType: "onboarding" as const, confirmed: true }));
    });
  }

  if (step === 0) {
    return (
      <div className="animate-rise py-10 md:py-16">
        <p className="label">{C.coach.title}</p>
        <h1 className="h-display mt-6 text-[48px] md:text-[64px]">Your corner<br /><em className="text-gold">between rounds.</em></h1>
        <p className="mt-6 max-w-md text-lg text-sub">{C.product.promise}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <button className="btn-gold" onClick={() => setStep(1)}>Step into your corner <ArrowRight className="h-4 w-4" /></button>
          <button className="btn-line" onClick={() => { setDemo(true); window.location.reload(); }}>Explore the demo first</button>
        </div>
        <div className="mt-14 flex max-w-md gap-3 rounded-2xl border border-line p-5 text-[14px] text-sub">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <p>Everything you say stays on this machine. AI runs on this Mac with Apple’s open-source MLX. Nothing reaches Clifford or the room unless you share it. <Link href="/app/settings#privacy" className="text-gold">Details</Link></p>
        </div>
      </div>
    );
  }

  const steps = [
    { q: "What should we call you?", v: name, set: setName, ph: "First name", multi: false },
    { q: "What's the audacious goal you're moving toward?", v: goal, set: setGoal, ph: "e.g. Double revenue in 18 months", multi: true, hint: "It gets pinned to your Today screen so you can track progress." },
    { q: "What matters most along the way?", v: matters, set: setMatters, ph: "e.g. Family dinners, my health, my early team", multi: true, hint: "Separate with commas. Your corner will flag moves that trade these away." },
  ];
  const s = steps[step - 1];

  return (
    <div className="animate-rise py-10" key={step}>
      <p className="label">Setup · {Math.min(step, 4)} of 4</p>
      {step <= 3 ? (
        <>
          <h1 className="h-display mt-5 text-[34px] md:text-[44px]">{s.q}</h1>
          {s.multi ? (
            <textarea autoFocus value={s.v} onChange={(e) => s.set(e.target.value)} placeholder={s.ph} rows={3} className="input mt-8 text-lg" />
          ) : (
            <input autoFocus value={s.v} onChange={(e) => s.set(e.target.value)} placeholder={s.ph} className="input mt-8 text-lg" onKeyDown={(e) => e.key === "Enter" && setStep(step + 1)} />
          )}
          {"hint" in s && s.hint && <p className="mt-2 text-[13px] text-muted">{s.hint}</p>}
        </>
      ) : (
        <>
          <h1 className="h-display mt-5 text-[34px] md:text-[44px]">Which day is your live session?</h1>
          <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {DAYS.map((d, i) => (
              <button key={d} onClick={() => setDay(i)} className={`min-h-[48px] rounded-xl border text-[15px] ${day === i ? "border-gold bg-gold/10 text-gold" : "border-line text-sub hover:border-gold-deep"}`}>{d}</button>
            ))}
          </div>
        </>
      )}
      <div className="mt-10 flex items-center gap-3">
        {step < 4 ? <button className="btn-gold" onClick={() => setStep(step + 1)}>Continue</button> : <button className="btn-gold" onClick={finish}>Enter your corner</button>}
        <button className="btn-ghost" onClick={() => (step < 4 ? setStep(step + 1) : finish())}>Skip</button>
      </div>
    </div>
  );
}
