"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { CheckCircle2, CircleAlert, Copy, Cpu, Database, Download, FlaskConical, Loader2, Moon, Sun, Trash2, Upload } from "lucide-react";
import { db, defaultReminders, defaultSettings, isDemo, saveSettings, setDemo, DEMO_DB } from "@/lib/db";
import { exportAll, parseImport, applyImport, deleteEverything } from "@/lib/export";
import { coachConfig as C } from "@/config/coach.config";
import { Dialog, ErrorNote, PageHeader, Pill, Section, cx, fmtDate } from "@/components/ui";
import Dexie from "dexie";

type Health = {
  checkedAt: string;
  ai: { running: boolean; models: { name: string; size?: number; parameterSize?: string }[]; endpoint: string; defaultModel: string; backend: "mlx" | "ollama"; label: string };
  voice: { backend: "mlx" | "whispercpp"; label: string; binary: boolean; ffmpeg: boolean; model: boolean; modelPath: string };
  node: string;
};

const gb = (b?: number) => (b ? `${(b / 1e9).toFixed(1)} GB` : "");

function Cmd({ children }: { children: string }) {
  const [c, setC] = useState(false);
  return (
    <div className="group flex items-center gap-2 rounded-lg border border-line bg-ink px-3 py-2 font-mono text-[12.5px] text-sub">
      <code className="flex-1 overflow-x-auto whitespace-nowrap">{children}</code>
      <button aria-label="Copy command" className="text-muted hover:text-gold" onClick={() => { navigator.clipboard.writeText(children); setC(true); setTimeout(() => setC(false), 1200); }}>
        {c ? <CheckCircle2 className="h-4 w-4 text-ok" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}

function Status({ ok, label, detail }: { ok: boolean; label: string; detail?: string }) {
  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      {ok ? <CheckCircle2 className="h-4 w-4 text-ok" aria-label="OK" /> : <CircleAlert className="h-4 w-4 text-warn" aria-label="Needs attention" />}
      <span className="flex-1 text-[15px]">{label}</span>
      {detail && <span className="text-[13px] text-muted">{detail}</span>}
    </li>
  );
}

export default function Settings() {
  const settings = useLiveQuery(async () => (await db().settings.get("settings")) ?? defaultSettings, []);
  const [health, setHealth] = useState<Health | null>(null);
  const [checking, setChecking] = useState(false);
  const [test, setTest] = useState<{ busy: boolean; out?: string; err?: string }>({ busy: false });
  const [imp, setImp] = useState<{ data: Record<string, unknown[]>; counts: Record<string, number> } | null>(null);
  const [impErr, setImpErr] = useState<string | null>(null);
  const [del, setDel] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const fileRef = useRef<HTMLInputElement>(null);
  const demo = typeof window !== "undefined" && isDemo();

  const check = useCallback(async () => {
    setChecking(true);
    try { setHealth(await (await fetch("/api/health", { cache: "no-store" })).json()); } catch { setHealth(null); }
    setChecking(false);
  }, []);
  useEffect(() => { check(); setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark"); }, [check]);

  function applyTheme(t: "dark" | "light") {
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("tr.theme", t); } catch { /* ignore */ }
    saveSettings({ theme: t });
  }

  async function runTest() {
    setTest({ busy: true });
    try {
      const r = await fetch("/api/ai/draftCommitment", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: settings?.model, input: { context: "Test from settings.", move: "Talk to my co-founder about the engineering role this week" } }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || j.error);
      setTest({ busy: false, out: `${j.model} → "${j.data.description}" (in ${j.data.daysFromNow} days)` });
    } catch (e) { setTest({ busy: false, err: (e as Error).message || "Test failed." }); }
  }

  const models = health?.ai.models ?? [];
  const selected = settings?.model ?? "";

  return (
    <div className="animate-rise">
      <PageHeader label="Settings" title="Your corner, your rules" />

      {/* Local AI */}
      <Section title="Local AI" className="mt-0" action={<button onClick={check} className="text-[13px] text-gold">{checking ? "Checking…" : "Check again"}</button>}>
        <div className="card p-6">
          <div className="flex items-start gap-4">
            <Cpu className="mt-1 h-6 w-6 shrink-0 text-gold" strokeWidth={1.5} />
            <div>
              <p className="font-serif text-[22px]">Your corner runs on your machine.</p>
              <p className="mt-1 text-[14px] text-sub">Reflections are processed on this Mac{health?.ai.backend === "mlx" ? " with Apple’s open-source MLX" : ""}. No external AI service is used, and there are no API keys.</p>
            </div>
          </div>
        </div>
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
          <Status ok={!!health?.ai.running} label={`${health?.ai.label ?? "Local AI"} server`} detail={health?.ai.running ? health.ai.endpoint.replace("http://", "") : "Not running"} />
          <Status ok={models.length > 0} label="Language model" detail={models.length ? (health?.ai.backend === "mlx" ? models.length === 1 ? models[0].name.split("/").pop() : `${models.length} cached` : `${models.length} found`) : "None"} />
          <Status ok={!!health?.voice.binary} label={`${health?.voice.label ?? "Speech"} (voice)`} detail={health?.voice.binary ? "Found" : "Not found"} />
          <Status ok={!!health?.voice.model} label="Transcription model" detail={health?.voice.modelPath.split("/").pop()} />
          <Status ok={!!health?.voice.ffmpeg} label="ffmpeg (audio conversion)" />
        </ul>
        {health && <p className="mt-2 text-[12px] text-muted">Last checked {fmtDate(health.checkedAt, { hour: "numeric", minute: "2-digit", second: "2-digit" })} · Node {health.node}</p>}

        {models.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-[13px] font-medium text-sub">Model</p>
            <div className="space-y-2">
              {models.map((m) => {
                const on = selected ? selected === m.name : m.name === health?.ai.defaultModel || (!models.some((x) => x.name === health?.ai.defaultModel) && m === models[0]);
                return (
                  <button key={m.name} onClick={() => saveSettings({ model: m.name })} aria-pressed={on}
                    className={cx("flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left", on ? "border-gold bg-gold/10" : "border-line hover:border-gold-deep")}>
                    <span className={cx("font-mono text-[14px]", on && "text-gold")}>{m.name}</span>
                    <span className="text-[12px] text-muted">{m.parameterSize} · {gb(m.size)}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button className="btn-line text-[14px]" onClick={runTest} disabled={test.busy}>{test.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />} Test prompt</button>
              {test.out && <span className="text-[13px] text-ok">{test.out}</span>}
              {test.err && <span className="text-[13px] text-bad">{test.err}</span>}
            </div>
          </div>
        )}

        {health && (!health.ai.running || !models.length || !health.voice.binary || !health.voice.model || !health.voice.ffmpeg) && (
          <div className="mt-6 space-y-4 rounded-2xl border border-line p-5">
            <p className="font-semibold">Setup (Mac with Apple silicon, one time)</p>
            <p className="text-[13px] text-sub">Copy these into Terminal. Model files download once; after that everything works offline. Nothing is installed unless you run it.</p>
            {health.ai.backend === "mlx" ? (
              <>
                {(!health.ai.running || !health.voice.binary || !health.voice.ffmpeg) && <div className="space-y-2"><p className="text-[13px] text-muted">1 · Install Apple MLX tools and ffmpeg</p><Cmd>brew install uv ffmpeg && uv tool install mlx-lm && uv tool install mlx-whisper</Cmd></div>}
                {!health.ai.running && <div className="space-y-2"><p className="text-[13px] text-muted">2 · Start the local model server (first run downloads ~4.7 GB). Leave it running. On 8 GB RAM, use mlx-community/Qwen3-4B-4bit.</p><Cmd>{`mlx_lm.server --model ${health.ai.defaultModel} --host 127.0.0.1 --port 8080`}</Cmd><p className="text-[12px] text-muted">Or from the project folder: npm run ai</p></div>}
              </>
            ) : (
              <>
                {!health.ai.running && <div className="space-y-2"><p className="text-[13px] text-muted">Install and start Ollama</p><Cmd>brew install ollama && brew services start ollama</Cmd></div>}
                {!models.length && <div className="space-y-2"><p className="text-[13px] text-muted">Download the model (~5 GB)</p><Cmd>ollama pull qwen3:8b</Cmd></div>}
                {(!health.voice.binary || !health.voice.model) && <div className="space-y-2"><p className="text-[13px] text-muted">Voice</p><Cmd>brew install whisper-cpp ffmpeg && npm run setup:whisper</Cmd></div>}
              </>
            )}
            <p className="text-[12px] text-muted">Text capture works without voice. Everything else needs the model server running.</p>
          </div>
        )}
      </Section>

      {/* Privacy */}
      <Section title="Privacy & data">
        <div id="privacy" className="card p-6">
          <p className="font-serif text-[22px]">What leaves this device</p>
          <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-sub">
            <p><span className="text-fg">Nothing goes to a cloud AI.</span> Your reflections, transcripts, situations, rehearsals, moves and Corner Card are stored in this browser on this computer. AI and transcription run on this machine, using Apple’s open-source MLX by default.</p>
            <p>Recordings are sent only to this app&apos;s own local server, converted and transcribed, then deleted. Raw audio is never stored.</p>
            <p>Nothing is shared with {C.coach.firstName} or the room automatically. Briefs leave only when you copy, download or share them.</p>
            <p className="text-[13px] text-muted">Honest limits: this is a prototype. Browser storage isn&apos;t an encrypted vault. Anyone with access to this unlocked computer account could read it, and clearing browser data deletes it. Export regularly if it matters to you.</p>
          </div>
        </div>
        <div className="mt-3 rounded-2xl border border-line p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[15px]">Keep full transcripts</p>
              <p className="text-[13px] text-muted">{settings?.keepTranscripts ? "Your exact words are kept with each situation." : "Only your corner's summary is kept for new captures. Original wording can't be recovered."}</p>
            </div>
            <button role="switch" aria-checked={!!settings?.keepTranscripts} aria-label="Keep full transcripts" onClick={() => saveSettings({ keepTranscripts: !settings?.keepTranscripts })}
              className={cx("relative h-7 w-12 shrink-0 rounded-full transition", settings?.keepTranscripts ? "bg-gold" : "bg-line")}>
              <span className={cx("absolute top-1 h-5 w-5 rounded-full bg-ink transition", settings?.keepTranscripts ? "left-6" : "left-1")} />
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-line" onClick={exportAll}><Download className="h-4 w-4" /> Export everything (JSON)</button>
          <button className="btn-line" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Import</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; e.target.value = "";
            if (!f) return;
            setImpErr(null);
            try { setImp(await parseImport(f)); } catch (er) { setImpErr((er as Error).message); }
          }} />
          <button className="btn-ghost text-bad" onClick={() => setDel(true)}><Trash2 className="h-4 w-4" /> Delete everything</button>
        </div>
        {impErr && <div className="mt-3"><ErrorNote message={impErr} /></div>}
      </Section>

      {/* Reminders */}
      <Section title="Check-in reminders">
        <Reminders r={settings?.reminders ?? defaultReminders} />
      </Section>

      {/* Appearance */}
      <Section title="Appearance">
        <div className="flex gap-2">
          {([["dark", Moon, "Dark"], ["light", Sun, "Light"]] as const).map(([k, Icon, l]) => (
            <button key={k} onClick={() => applyTheme(k)} aria-pressed={theme === k} className={cx("btn border", theme === k ? "border-gold text-gold" : "border-line text-sub")}><Icon className="h-4 w-4" /> {l}</button>
          ))}
        </div>
      </Section>

      {/* Demo */}
      <Section title="Demo mode">
        <div className="rounded-2xl border border-line p-5">
          <p className="text-[15px]">{demo ? "You're exploring Marcus Bell's fictional history." : "Explore a fully populated corner with two weeks of fictional history."}</p>
          <p className="mt-1 text-[13px] text-muted">Demo data lives in a separate database. Your own data is never touched. New AI responses in demo mode are still generated live by your local model.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-gold" onClick={() => { setDemo(!demo); window.location.href = "/app"; }}>{demo ? "Exit demo, back to my data" : "Open the demo"}</button>
            {demo && <button className="btn-ghost" onClick={async () => { await Dexie.delete(DEMO_DB); window.location.href = "/app"; }}>Reset demo data</button>}
          </div>
        </div>
      </Section>

      {/* Coach config */}
      <Section title="Coach configuration">
        <div className="rounded-2xl border border-line p-5">
          <div className="flex flex-wrap items-center gap-2"><Database className="h-4 w-4 text-gold" /><p className="font-semibold">{C.methodology.name}</p><Pill tone="warn">Draft · awaiting {C.coach.firstName}</Pill></div>
          <p className="mt-2 text-[13px] text-muted">Drawn from {C.coach.firstName}&apos;s public book, course and website. Edit <code className="text-sub">config/coach.config.ts</code> once he confirms the canonical version.</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {C.methodology.lenses.map((l) => (
              <li key={l.id} className="rounded-xl border border-line p-3"><p className="text-[14px] font-semibold">{l.name}</p><p className="mt-1 text-[13px] text-sub">{l.description}</p></li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-muted">{C.coach.disclaimer}</p>
        </div>
      </Section>

      <Dialog open={!!imp} onClose={() => setImp(null)} title="Import this data?">
        {imp && (
          <div className="space-y-4">
            <ul className="grid grid-cols-2 gap-1 text-[14px] text-sub">{Object.entries(imp.counts).filter(([, n]) => n).map(([k, n]) => <li key={k}>{k}: <span className="text-fg">{n}</span></li>)}</ul>
            <p className="text-[13px] text-muted">Records with the same ID will be replaced. Everything else is kept.</p>
            <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setImp(null)}>Cancel</button><button className="btn-gold" onClick={async () => { await applyImport(imp.data); setImp(null); }}>Import</button></div>
          </div>
        )}
      </Dialog>

      <Dialog open={del} onClose={() => { setDel(false); setConfirmText(""); }} title="Delete everything?">
        <div className="space-y-4">
          <p className="text-sub">This permanently deletes {demo ? "the demo data" : "all your data in this app on this device"}: situations, rehearsals, moves, report-backs, briefs and your Corner Card. It does not delete exports you&apos;ve saved elsewhere.</p>
          <label className="block text-[13px] text-sub">Type <span className="font-mono text-fg">DELETE</span> to confirm
            <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} className="input mt-2 font-mono" autoComplete="off" />
          </label>
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => setDel(false)}>Cancel</button>
            <button className="btn bg-bad text-white hover:opacity-90" disabled={confirmText !== "DELETE"} onClick={async () => { await deleteEverything(); window.location.href = "/app"; }}>Delete everything</button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function Reminders({ r }: { r: typeof defaultReminders }) {
  const [perm, setPerm] = useState<string>(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  const set = (patch: Partial<typeof defaultReminders>) => saveSettings({ reminders: { ...r, ...patch } });
  return (
    <div className="rounded-2xl border border-line p-5">
      <div className="flex items-center justify-between gap-4">
        <div><p className="text-[15px]">Remind me to check in</p><p className="text-[13px] text-muted">A short prompt on Today at the times you choose. Nothing in between.</p></div>
        <button role="switch" aria-checked={r.enabled} aria-label="Check-in reminders" onClick={() => set({ enabled: !r.enabled })}
          className={cx("relative h-7 w-12 shrink-0 rounded-full transition", r.enabled ? "bg-gold" : "bg-line")}>
          <span className={cx("absolute top-1 h-5 w-5 rounded-full bg-ink transition", r.enabled ? "left-6" : "left-1")} />
        </button>
      </div>
      {r.enabled && (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <label className="block"><span className="mb-1.5 block text-[13px] text-sub">Morning</span><input type="time" value={r.morning} onChange={(e) => set({ morning: e.target.value })} className="input" /></label>
            <label className="block"><span className="mb-1.5 block text-[13px] text-sub">Evening</span><input type="time" value={r.evening} onChange={(e) => set({ evening: e.target.value })} className="input" /></label>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {perm === "granted"
              ? <button className="btn-line text-[14px]" onClick={() => set({ notify: !r.notify })}>{r.notify ? "Notifications on · turn off" : "Turn on notifications"}</button>
              : perm === "unsupported" ? <span className="text-[13px] text-muted">This browser can&apos;t show notifications.</span>
              : <button className="btn-line text-[14px]" onClick={async () => { const p = await Notification.requestPermission(); setPerm(p); if (p === "granted") set({ notify: true }); }}>Also send a notification</button>}
          </div>
          <p className="mt-3 text-[12px] text-muted">Notifications show while The Training Room is open in a tab or installed as an app. Background reminders on your phone come with the native app.</p>
        </>
      )}
    </div>
  );
}
