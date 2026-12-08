"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Keyboard, Mic, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useVoice } from "@/lib/voice";
import { VoicePanel } from "./Voice";
import { ErrorNote, Thinking, useCrisis } from "./ui";
import { processCapture, saveCapture } from "@/lib/actions";
import { AIError, CrisisSignal } from "@/lib/client";
import { getSettings } from "@/lib/db";
import { screenText } from "@/lib/safety";

type Stage = "idle" | "listening" | "review" | "typing" | "synth" | "error";

/**
 * Voice first: tap the mic and talk; the mic stays on and your words appear as you speak.
 * Tap stop and you see the whole transcript, then choose: Summarize, Keep talking, or Delete.
 * Typing is a separate, explicit choice.
 */
export function Capture() {
  const router = useRouter();
  const crisis = useCrisis();
  const [maxS, setMaxS] = useState(300);
  const v = useVoice(maxS);
  const [stage, setStage] = useState<Stage>("idle");
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ id: string; text: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [lastSynth, setLastSynth] = useState("");
  const [sure, setSure] = useState(false);

  useEffect(() => { getSettings().then((s) => setMaxS(s.maxRecordingSeconds)); }, []);

  async function summarize(text: string, kind: "voice" | "text") {
    const t = text.trim();
    if (!t) { setErr("Didn't catch anything. Try again a little closer to the mic, or type instead."); setStage("error"); return; }
    if (screenText(t) === "crisis") { await saveCapture(t, kind, true); crisis.show(); reset(); return; }
    const id = saved?.text === t ? saved.id : await saveCapture(t, kind, false); // saved BEFORE any AI call
    setSaved({ id, text: t });
    setLastSynth(t); setStage("synth"); setErr(null);
    try {
      const { situationId } = await processCapture(id);
      router.push(`/app/situations/${situationId}?new=1`);
    } catch (e) {
      if (e instanceof CrisisSignal) { crisis.show(); reset(); return; }
      setErr(e instanceof AIError ? e.message : "Your corner couldn't summarize that. Your words are saved in your Log.");
      setStage("error");
    }
  }

  async function talk() {
    setErr(null);
    const ok = await v.start(toReview, "");
    if (ok) { setDraft(""); setEditing(false); setStage("listening"); }
  }
  function toReview(t: string) { setDraft(t.trim()); setSure(false); setStage("review"); }
  async function keepTalking() {
    setEditing(false);
    const ok = await v.start(toReview, draft);
    if (ok) setStage("listening");
  }

  function reset() { setTyped(""); setDraft(""); setEditing(false); setErr(null); setSaved(null); setStage("idle"); }

  return (
    <div className="card relative overflow-hidden px-6 py-10 md:px-10 md:py-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/[0.06] blur-3xl" aria-hidden />

      {stage === "idle" && (
        <div className="animate-rise flex flex-col items-center text-center">
          <h2 className="h-display text-[40px] md:text-[52px]">What&apos;s happening?</h2>
          <p className="mt-3 text-sub">Tap and talk. Stop when you&apos;re done and your corner will summarize it.</p>
          <button onClick={talk} aria-label="Start talking" disabled={v.mode === "checking"}
            className="group relative mt-10 grid h-28 w-28 place-items-center rounded-full bg-gold text-[#14110A] shadow-[0_20px_60px_-10px_rgba(233,185,73,.35)] transition hover:bg-gold-hi active:scale-[.98] md:h-32 md:w-32">
            <span className="absolute inset-0 animate-breathe rounded-full border border-gold" aria-hidden />
            <Mic className="h-9 w-9" strokeWidth={1.75} />
          </button>
          <button className="btn-ghost mt-8 text-[14px]" onClick={() => setStage("typing")}><Keyboard className="h-4 w-4" /> Type instead</button>
          {v.note && <p className="mt-4 max-w-sm text-[12px] text-muted">{v.note}</p>}
          {v.error && <div className="mt-6 w-full text-left"><ErrorNote message={v.error}><button className="font-semibold text-gold" onClick={() => setStage("typing")}>Type instead</button></ErrorNote></div>}
        </div>
      )}

      {stage === "listening" && <VoicePanel v={v} onCancel={() => { v.cancel(); reset(); }} />}

      {stage === "review" && (
        <div className="animate-rise">
          <div className="flex items-baseline justify-between gap-3">
            <p className="label">Your words</p>
            {draft && <p className="text-[12px] text-muted">{draft.split(/\s+/).length} words</p>}
          </div>
          {!draft ? (
            <div className="mt-6 text-center">
              <p className="font-serif text-[20px] text-sub">I didn&apos;t catch anything.</p>
              <p className="mt-1 text-[14px] text-muted">Try again a little closer to the mic, or type instead.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button className="btn-ghost" onClick={() => setStage("typing")}><Keyboard className="h-4 w-4" /> Type instead</button>
                <button className="btn-gold" onClick={talk}><Mic className="h-4 w-4" /> Try again</button>
              </div>
            </div>
          ) : (
            <>
              {editing
                ? <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} rows={8} className="input mt-4 resize-y font-serif text-[19px] leading-relaxed" />
                : <div className="mt-4 max-h-[340px] overflow-y-auto rounded-2xl border border-line bg-ink/60 p-5"><p className="whitespace-pre-wrap font-serif text-[19px] leading-relaxed">{draft}</p></div>}
              <p className="mt-3 text-[13px] text-muted">Look right? Summarize it, or keep talking to add more.</p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1">
                  {sure
                    ? <span className="flex items-center gap-1"><button className="btn-ghost text-[14px] text-bad" onClick={() => { setSure(false); reset(); }}><Trash2 className="h-4 w-4" /> Delete for good</button><button className="btn-ghost text-[14px]" onClick={() => setSure(false)}>Keep it</button></span>
                    : <button className="btn-ghost text-[14px] hover:text-bad" onClick={() => setSure(true)}><Trash2 className="h-4 w-4" /> Delete</button>}
                  {!editing && <button className="btn-ghost text-[14px]" onClick={() => setEditing(true)}><Pencil className="h-4 w-4" /> Fix a word</button>}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button className="btn-line" onClick={keepTalking}><RotateCcw className="h-4 w-4" /> Keep talking</button>
                  <button className="btn-gold" onClick={() => summarize(draft, "voice")}>Summarize</button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {stage === "typing" && (
        <div className="animate-rise">
          <p className="label">Type it out</p>
          <textarea autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} rows={7}
            placeholder="What's on your mind? Start wherever you are." className="input mt-4 resize-y font-serif text-[19px] leading-relaxed" />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button className="btn-ghost" onClick={reset}>Cancel</button>
            <button className="btn-gold" disabled={!typed.trim()} onClick={() => summarize(typed, "text")}>Summarize</button>
          </div>
        </div>
      )}

      {stage === "synth" && (
        <div className="flex flex-col items-center py-6 text-center">
          <Thinking lines={["Your corner is reviewing…", "Finding what's at stake…", "Looking for what you might be missing…"]} />
          <p className="text-[13px] text-muted">Running on your Mac. Your words are already saved.</p>
          {lastSynth && <p className="mt-6 line-clamp-4 max-w-xl border-l-2 border-line pl-4 text-left font-serif italic text-muted">{lastSynth}</p>}
        </div>
      )}

      {stage === "error" && (
        <div className="animate-rise">
          <ErrorNote message={err ?? "Something went wrong."} onRetry={saved ? () => summarize(saved.text, "voice") : undefined}>
            <button className="font-semibold text-sub hover:text-fg" onClick={reset}>Start over</button>
          </ErrorNote>
          {saved?.text && <p className="mt-4 border-l-2 border-line pl-4 font-serif italic text-sub">{saved.text}</p>}
        </div>
      )}
    </div>
  );
}
