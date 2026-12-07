"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { X, LifeBuoy } from "lucide-react";
import { coachConfig as C } from "@/config/coach.config";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function PageHeader({ label, title, children }: { label?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        {label && <p className="label">{label}</p>}
        <h1 className="h-display mt-3 text-[34px] md:text-[44px]">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Section({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("mt-12", className)}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[12px] font-semibold uppercase tracking-label text-sub">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-serif text-xl">{title}</p>
      {body && <p className="mx-auto mt-2 max-w-sm text-[14px] text-sub">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Thinking({ lines = ["Your corner is reviewing…"] }: { lines?: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const t = setInterval(() => setI((x) => Math.min(x + 1, lines.length - 1)), 2600);
    return () => clearInterval(t);
  }, [lines.length]);
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-4 py-6">
      <span className="relative flex h-3 w-3">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/50" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-gold" />
      </span>
      <span key={i} className="animate-rise font-serif text-lg italic text-sub">{lines[i]}</span>
    </div>
  );
}

export function ErrorNote({ message, onRetry, children }: { message: string; onRetry?: () => void; children?: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-bad/40 bg-bad/10 px-4 py-3 text-[14px]">
      <p className="text-fg">{message}</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {onRetry && <button onClick={onRetry} className="font-semibold text-gold hover:text-gold-hi">Try again</button>}
        {children}
      </div>
    </div>
  );
}

export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input,textarea,button,select")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={cx("animate-rise max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-line bg-raised p-6 sm:rounded-2xl sm:p-8", wide ? "sm:max-w-2xl" : "sm:max-w-lg")}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="font-serif text-2xl">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="-m-2 rounded-lg p-2 text-sub hover:bg-surface hover:text-fg"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-medium text-sub">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-muted">{hint}</span>}
    </label>
  );
}

export function Pill({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "gold" | "ok" | "warn" | "bad" }) {
  const t = { default: "border-line text-sub", gold: "border-gold-deep text-gold", ok: "border-ok/50 text-ok", warn: "border-warn/50 text-warn", bad: "border-bad/50 text-bad" }[tone];
  return <span className={cx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em]", t)}>{children}</span>;
}

/* ---------- Crisis handling ---------- */

const CrisisCtx = createContext<{ show: () => void }>({ show: () => {} });
export const useCrisis = () => useContext(CrisisCtx);

export function CrisisProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <CrisisCtx.Provider value={{ show: () => setOpen(true) }}>
      {children}
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-6" role="alertdialog" aria-modal="true" aria-labelledby="crisis-title">
          <div className="w-full max-w-lg rounded-2xl border border-line bg-raised p-8">
            <LifeBuoy className="h-8 w-8 text-gold" strokeWidth={1.5} />
            <h2 id="crisis-title" className="mt-5 font-serif text-2xl">Let&apos;s pause here.</h2>
            <p className="mt-4 leading-relaxed text-sub">{C.scope.crisis.copy}</p>
            <ul className="mt-6 space-y-2">
              {C.scope.crisis.resources.map((r) => (
                <li key={r.label} className="flex justify-between gap-4 rounded-xl border border-line px-4 py-3 text-[15px]">
                  <span className="text-sub">{r.label}</span><span className="font-semibold text-fg">{r.value}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[12px] text-muted">Nobody has been notified. This app never contacts anyone on your behalf. Your words are saved privately on this device.</p>
            <button className="btn-line mt-6 w-full" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </CrisisCtx.Provider>
  );
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  const d = iso.length === 10 ? new Date(iso + "T12:00:00") : new Date(iso);
  return d.toLocaleDateString(undefined, opts);
}

export function relDue(date: string) {
  const t = new Date(); t.setHours(12, 0, 0, 0);
  const d = new Date(date + "T12:00:00");
  const days = Math.round((d.getTime() - t.getTime()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `${-days} days ago`;
  if (days < 7) return d.toLocaleDateString(undefined, { weekday: "long" });
  return fmtDate(date);
}
