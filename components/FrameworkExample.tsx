"use client";
import { Dialog } from "./ui";
import type { Framework } from "@/config/coach.config";

/** A complete worked example, so members see what the exercise is and what it turns into before they start. */
export function FrameworkExample({ fw, open, onClose }: { fw: Framework; open: boolean; onClose: () => void }) {
  if (fw.kind === "spar") return <SparExample open={open} onClose={onClose} />;
  const ex = fw.example;
  if (!ex) return null;
  return (
    <Dialog open={open} onClose={onClose} title={`Example: ${fw.name}`} wide>
      <p className="text-[13px] text-muted">A worked example from a fictional founder. Your answers can be as short or long as you like.</p>
      <ol className="mt-5 space-y-4">
        {fw.steps.map((s, i) => (
          <li key={i} className="border-l border-line pl-4">
            <p className="text-[13px] text-muted">{s.q}</p>
            <p className="mt-1 text-[15px]">{ex.answers[i]}</p>
          </li>
        ))}
      </ol>
      <p className="label mt-8">What it turns into</p>
      <div className="mt-3 rounded-2xl border border-gold-deep/60 bg-gold/[0.05] p-5">
        <p className="font-serif text-[18px] leading-snug">{ex.summary}</p>
        <p className="mt-3 text-[14px] italic text-sub">{ex.insight}</p>
        {ex.items && (
          <ul className="mt-4 space-y-1.5 text-[14px]">{ex.items.map((x) => <li key={x} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{x}</li>)}</ul>
        )}
        <p className="mt-4 border-t border-line pt-3 text-[14px]"><span className="font-semibold text-gold">Your move: </span>{ex.move}</p>
      </div>
      <p className="mt-4 text-[13px] text-sub">You walk away with: <span className="text-fg">{fw.outputLabel}</span>.</p>
      <div className="mt-6 flex justify-end"><button className="btn-gold" onClick={onClose}>Got it</button></div>
    </Dialog>
  );
}

function SparExample({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Example: Spar a Hard Conversation" wide>
      <p className="text-sub">Pick a conversation you keep putting off. Say who it&apos;s with, what they&apos;re likely to feel, and what you want. Your corner plays them for three short rounds, and gives you notes between each.</p>
      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-[13px]">
        <div className="bg-surface p-3"><p className="text-muted">Across from you</p><p className="mt-0.5 font-serif text-[17px]">Daniel · Co-founder</p></div>
        <div className="bg-surface p-3"><p className="text-gold">Your objective</p><p className="mt-0.5 text-sub">He understands the VP Engineering decision is made.</p></div>
      </div>
      <div className="mt-6 space-y-4">
        <div className="border-l-2 border-line pl-4"><p className="text-[11px] uppercase tracking-label text-muted">Daniel</p><p className="mt-1 font-serif text-[18px]">So after six years, you&apos;re telling me I&apos;m not good enough to run the team I built?</p></div>
        <div className="ml-auto max-w-[90%] border-r-2 border-gold-deep pr-4 text-right"><p className="text-[11px] uppercase tracking-label text-muted">You</p><p className="mt-1 text-sub">I sort of feel like maybe we need someone with more experience at the top.</p></div>
      </div>
      <div className="mt-6 rounded-2xl border border-gold-deep bg-ink p-5 text-[14px]">
        <p className="label">Your corner · after round 1</p>
        <p className="mt-3"><span className="font-semibold text-ok">Landed: </span>You didn&apos;t pretend it was a routine catch-up.</p>
        <p className="mt-1.5"><span className="font-semibold text-bad">Leaked: </span>&ldquo;I sort of feel like maybe&rdquo; makes a decision sound like a suggestion.</p>
        <p className="mt-1.5"><span className="font-semibold text-gold">Try next: </span>&ldquo;I&apos;ve decided we&apos;re hiring a VP of Engineering, and I want to talk about what that means for you.&rdquo;</p>
      </div>
      <p className="label mt-8">What it turns into</p>
      <div className="mt-3 rounded-2xl border border-gold-deep/60 bg-gold/[0.05] p-5 text-[14px]">
        <p><span className="font-semibold text-gold">Opening line: </span>&ldquo;Daniel, I&apos;ve made a decision about engineering and I wanted you to hear it from me first.&rdquo;</p>
        <p className="mt-2"><span className="font-semibold text-fg">Expect: </span>He&apos;ll hear it as being pushed out, and ask who else knew.</p>
        <p className="mt-2"><span className="font-semibold text-fg">Your move: </span>Book 45 minutes with Daniel this week and open with that line.</p>
      </div>
      <div className="mt-6 flex justify-end"><button className="btn-gold" onClick={onClose}>Got it</button></div>
    </Dialog>
  );
}
