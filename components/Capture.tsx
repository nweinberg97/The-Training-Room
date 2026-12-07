"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Keyboard, Mic } from "lucide-react";
import { useVoice } from "@/lib/voice";
import { VoicePanel } from "./Voice";
import { ErrorNote, Thinking, useCrisis } from "./ui";
import { processCapture, saveCapture } from "@/lib/actions";
import { AIError, CrisisSignal } from "@/lib/client";
import { getSettings } from "@/lib/db";
import { screenText } from "@/lib/safety";

type Stage = "idle" | "listening" | "transcribing" | "review" | "synth" | "saved";

/** Voice first: speak → see your words → get your summary. Typing is always one tap away. */
export function Capture() {
  const router = useRouter();
  const crisis = useCrisis();
  const [maxS, setMaxS] = useState(300);
  const v = useVoice(maxS);
  const [stage, setStage] = useState<Stage>("idle");
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [captureId, setCaptureId] = useState<string | null>(null);
  const [kind, setKind] = useState<"voice" | "text">("voice");

  useEffect(() => { getSettings().then((s) => setMaxS(s.maxRecordingSeconds)); }, []);
  useEffect(() => {
    if (stage === "listening" && !v.listening) setStage(v.busy ? "transcribing" : text ? "review" : v.error ? "review" : "idle");
    if (stage === "transcribing" && !v.busy) setStage("review");
  }, [v.listening, v.busy, v.error, stage, text]);

  async function speak() {
    setErr(null); setKind("voice");
    const ok = await v.start((t) => { setText((cur) => (cur ? `${cur.trim()} ${t}` : t)); setStage("review"); });
    if (ok) setStage("listening");
  }

  async function workThrough() {
    const t = text.trim();
    if (!t) return;
    setErr(null);
    if (screenText(t) === "crisis") { await saveCapture(t, kind, true); crisis.show(); reset(); return; }
    const id = captureId ?? (await saveCapture(t, kind, false)); // saved BEFORE any AI call
    setCaptureId(id);
    setStage("synth");
    try {
      const { situationId } = await processCapture(id);
      router.push(`/app/situations/${situationId}?new=1`);
    } catch (e) {
      if (e instanceof CrisisSignal) { crisis.show(); reset(); return; }
      setErr(e instanceof AIError ? e.message : "Your corner couldn't summarize that. Your words are saved in your Log.");
      setStage("review");
    }
  }

  async function saveForLater() {
    await saveCapture(text.trim(), kind, true);
    setText(""); setStage("saved");
    setTimeout(() => setStage("idle"), 2200);
  }

  function reset() { setText(""); setErr(null); setCaptureId(null); v.discardFailed(); setStage("idle"); }

  return (
    <div className="card relative overflow-hidden px-6 py-10 md:px-10 md:py-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/[0.06] blur-3xl" aria-hidden />

      {stage === "idle" && (
        <div className="animate-rise flex flex-col items-center text-center">
          <h2 className="h-display text-[40px] md:text-[52px]">What&apos;s happening?</h2>
          <p className="mt-3 text-sub">Talk it out. Your corner is listening.</p>
          <button onClick={speak} aria-label="Talk it out" disabled={v.mode === "checking"}
            className="group relative mt-10 grid h-28 w-28 place-items-center rounded-full bg-gold text-[#14110A] shadow-[0_20px_60px_-10px_rgba(233,185,73,.35)] transition hover:bg-gold-hi active:scale-[.98] md:h-32 md:w-32">
            <span className="absolute inset-0 animate-breathe rounded-full border border-gold" aria-hidden />
            <Mic className="h-9 w-9" strokeWidth={1.75} />
          </button>
          <button className="btn-ghost mt-8 text-[14px]" onClick={() => { setKind("text"); setStage("review"); }}><Keyboard className="h-4 w-4" /> Type instead</button>
          {v.note && <p className="mt-4 max-w-sm text-[12px] text-muted">{v.note}</p>}
          {v.error && <div className="mt-6 w-full text-left"><ErrorNote message={v.error}><button className="font-semibold text-gold" onClick={() => { setKind("text"); setStage("review"); }}>Type instead</button></ErrorNote></div>}
        </div>
      )}

      {stage === "listening" && <VoicePanel v={v} />}

      {stage === "transcribing" && <div className="flex justify-center"><Thinking lines={["Transcribing on this Mac…", "Almost there…"]} /></div>}

      {stage === "review" && (
        <div className="animate-rise">
          <div className="flex items-center justify-between">
            <p className="label">{kind === "voice" ? "Your words · edit anything" : "Type it out"}</p>
            {v.mode !== "none" && <button className="text-[13px] text-sub hover:text-fg" onClick={speak}><Mic className="mr-1 inline h-3.5 w-3.5" />{text ? "Add more" : "Speak"}</button>}
          </div>
          {(err || v.error) && <div className="mt-4"><ErrorNote message={err ?? v.error!} onRetry={v.failedBlob ? () => { setStage("transcribing"); v.retry(); } : captureId ? workThrough : undefined}>
            {v.failedBlob && <button className="font-semibold text-sub hover:text-fg" onClick={() => { v.discardFailed(); setKind("text"); }}>Discard recording and type</button>}
          </ErrorNote></div>}
          <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} rows={7}
            placeholder="What's on your mind? Start wherever you are."
            className="input mt-4 resize-y font-serif text-[19px] leading-relaxed" />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button className="btn-ghost" onClick={reset}>Cancel</button>
            <div className="flex gap-2">
              <button className="btn-line" disabled={!text.trim()} onClick={saveForLater}>Save for later</button>
              <button className="btn-gold" disabled={!text.trim()} onClick={workThrough}>Summarize</button>
            </div>
          </div>
        </div>
      )}

      {stage === "synth" && (
        <div className="flex flex-col items-center py-6 text-center">
          <Thinking lines={["Your corner is reviewing…", "Finding what's at stake…", "Looking for what you might be missing…"]} />
          <p className="text-[13px] text-muted">Running on your Mac. Your words are already saved.</p>
        </div>
      )}

      {stage === "saved" && (
        <div className="animate-rise py-10 text-center">
          <p className="font-serif text-2xl">Captured.</p>
          <p className="mt-2 text-sub">It&apos;s in your Log. Work through it whenever you&apos;re ready.</p>
        </div>
      )}
    </div>
  );
}
