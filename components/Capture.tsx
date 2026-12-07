"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Keyboard, Mic, Zap } from "lucide-react";
import { RecordButton, RecordingPanel, transcribeBlob, useRecorder } from "./Recorder";
import { ErrorNote, Thinking, cx, useCrisis } from "./ui";
import { processCapture, saveCapture } from "@/lib/actions";
import { AIError, CrisisSignal } from "@/lib/client";
import { getSettings } from "@/lib/db";
import { screenText } from "@/lib/safety";

type Stage = "idle" | "recording" | "transcribing" | "review" | "typing" | "synth" | "saved";

export function Capture() {
  const router = useRouter();
  const crisis = useCrisis();
  const [maxS, setMaxS] = useState(300);
  const r = useRecorder(maxS);
  const [stage, setStage] = useState<Stage>("idle");
  const [quick, setQuick] = useState(false);
  const [text, setText] = useState("");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [captureId, setCaptureId] = useState<string | null>(null);
  const [kind, setKind] = useState<"voice" | "text">("voice");

  useEffect(() => { getSettings().then((s) => setMaxS(s.maxRecordingSeconds)); }, []);
  useEffect(() => { r.onAutoStop.current = (b) => void handleBlob(b); });

  async function startRec() {
    setErr(null);
    setKind("voice");
    if (await r.start()) setStage("recording");
  }

  async function handleBlob(b: Blob) {
    setBlob(b);
    setStage("transcribing");
    try {
      const t = await transcribeBlob(b);
      setText(t);
      setBlob(null); // discard audio once we have text
      if (quick) return void (await saveQuick(t, "voice"));
      setStage("review");
    } catch (e) {
      setErr((e as Error).message);
      setStage("review");
    }
  }

  async function finishRec() {
    const b = await r.stop();
    if (!b) { setStage("idle"); return; }
    await handleBlob(b);
  }

  async function saveQuick(t: string, type: "voice" | "text") {
    await saveCapture(t.trim(), type, true);
    setText(""); setStage("saved");
    setTimeout(() => setStage("idle"), 2600);
  }

  async function workThrough() {
    const t = text.trim();
    if (!t) return;
    setErr(null);
    if (screenText(t) === "crisis") { await saveCapture(t, kind, true); crisis.show(); setText(""); setStage("idle"); return; }
    if (quick) return void (await saveQuick(t, kind));
    // persist BEFORE inference
    const id = captureId ?? (await saveCapture(t, kind, false));
    setCaptureId(id);
    setStage("synth");
    try {
      const { situationId } = await processCapture(id);
      router.push(`/app/situations/${situationId}?new=1`);
    } catch (e) {
      if (e instanceof CrisisSignal) { crisis.show(); setStage("idle"); setText(""); return; }
      setErr(e instanceof AIError ? e.message : "Your corner couldn't complete that. Your words are saved in Situations → Inbox.");
      setStage("review");
    }
  }

  function reset() { setText(""); setErr(null); setBlob(null); setCaptureId(null); setStage("idle"); }

  return (
    <div className="card relative overflow-hidden px-6 py-10 md:px-10 md:py-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/[0.06] blur-3xl" aria-hidden />

      {stage === "idle" && (
        <div className="animate-rise flex flex-col items-center text-center">
          <h2 className="h-display text-[40px] md:text-[52px]">What&apos;s happening?</h2>
          <p className="mt-3 text-sub">{quick ? "Quick capture. Saved to your inbox to work through later." : "Talk it out. Your corner is listening."}</p>
          <div className="mt-10"><RecordButton onClick={startRec} label={quick ? "Start quick capture" : "Talk it out"} /></div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <button className="btn-ghost text-[14px]" onClick={() => { setKind("text"); setStage("typing"); }}><Keyboard className="h-4 w-4" /> Type instead</button>
            <button onClick={() => setQuick((q) => !q)} aria-pressed={quick}
              className={cx("btn text-[14px]", quick ? "border border-gold-deep bg-gold/10 text-gold" : "text-sub hover:bg-raised hover:text-fg")}>
              <Zap className="h-4 w-4" /> Quick capture {quick ? "on" : ""}
            </button>
          </div>
          {r.error && <div className="mt-6 w-full text-left"><ErrorNote message={r.error}><button className="font-semibold text-gold" onClick={() => { setKind("text"); setStage("typing"); }}>Type instead</button></ErrorNote></div>}
        </div>
      )}

      {stage === "recording" && <RecordingPanel r={r} onDone={finishRec} />}

      {stage === "transcribing" && <div className="flex justify-center"><Thinking lines={["Transcribing on this machine…", "Still listening back…"]} /></div>}

      {(stage === "typing" || stage === "review") && (
        <div className="animate-rise">
          <div className="flex items-center justify-between">
            <p className="label">{stage === "review" ? (kind === "voice" ? "Your words · edit anything" : "Your words") : quick ? "Quick capture" : "Type it out"}</p>
            {stage === "review" && kind === "voice" && !blob && <button className="text-[13px] text-sub hover:text-fg" onClick={startRec}><Mic className="mr-1 inline h-3.5 w-3.5" />Re-record</button>}
          </div>
          {err && <div className="mt-4"><ErrorNote message={err} onRetry={blob ? () => handleBlob(blob) : captureId ? workThrough : undefined}>
            {blob && <button className="font-semibold text-sub hover:text-fg" onClick={() => { setBlob(null); setErr(null); setKind("text"); setStage("typing"); }}>Discard recording and type</button>}
          </ErrorNote></div>}
          <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} rows={7}
            placeholder="What's on your mind? Start wherever you are."
            className="input mt-4 resize-y font-serif text-[19px] leading-relaxed" />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button className="btn-ghost" onClick={reset}>Cancel</button>
            <div className="flex gap-2">
              {!quick && <button className="btn-line" disabled={!text.trim()} onClick={() => saveQuick(text, kind)}>Save for later</button>}
              <button className="btn-gold" disabled={!text.trim()} onClick={workThrough}>{quick ? "Save to inbox" : "Work through this"}</button>
            </div>
          </div>
        </div>
      )}

      {stage === "synth" && (
        <div className="flex flex-col items-center py-6 text-center">
          <Thinking lines={["Your corner is reviewing…", "Finding what's at stake…", "Looking for what you might be missing…", "Choosing the lens that fits…"]} />
          <p className="text-[13px] text-muted">Running on your local model. Your words are already saved.</p>
        </div>
      )}

      {stage === "saved" && (
        <div className="animate-rise py-10 text-center">
          <p className="font-serif text-2xl">Captured.</p>
          <p className="mt-2 text-sub">We&apos;ll work through it when you&apos;re ready.</p>
        </div>
      )}
    </div>
  );
}
