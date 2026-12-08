"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Home, Flag, BookOpen, Dumbbell, Target, UserRound, IdCard, FileText, Settings2 } from "lucide-react";
import { db, isDemo, setDemo, DEMO_DB } from "@/lib/db";
import { CrisisProvider, cx } from "@/components/ui";
import { Onboarding } from "@/components/Onboarding";
import { Wordmark } from "@/components/Wordmark";
import { registerSW } from "@/lib/sw";
import { OfferSidebar } from "@/components/Offers";
import { coachConfig as C } from "@/config/coach.config";
import { dueCheckin, notifyOnce } from "@/lib/reminders";

const NAV = [
  { href: "/app", label: "Today", icon: Home, exact: true },
  { href: "/app/goals", label: "Goals", icon: Flag },
  { href: "/app/log", label: "Log", icon: BookOpen },
  { href: "/app/frameworks", label: "Frameworks", icon: Dumbbell },
  { href: "/app/me", label: "Me", icon: UserRound, mobileOnly: true },
];
const SECONDARY = [
  { href: "/app/commitments", label: "Next steps", icon: Target },
  { href: "/app/card", label: "About you", icon: IdCard },
  { href: "/app/brief", label: "Session prep", icon: FileText },
  { href: "/app/settings", label: "Settings", icon: Settings2 },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [demo, setDemoState] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const url = new URL(window.location.href);
    const q = url.searchParams.get("demo");
    if (q === "1" || q === "0") {
      setDemo(q === "1");
      url.searchParams.delete("demo");
      window.history.replaceState(null, "", url.toString());
    }
    setDemoState(isDemo());
    registerSW();
    (async () => {
      if (isDemo() && (await db().profiles.count()) === 0) {
        const { seedDemo } = await import("@/demo/seed");
        await seedDemo();
      }
      setReady(true);
    })();
  }, []);

  // null = still loading, false = no profile yet
  const profile = useLiveQuery(async () => (ready ? (await db().profiles.get("me")) ?? false : null), [ready], null);
  const dueCount = useLiveQuery(async () => {
    if (!ready) return 0;
    const t = new Date().toLocaleDateString("en-CA");
    return db().commitments.where("status").equals("open").filter((c) => c.dueDate <= t).count();
  }, [ready]);
  const pending = useLiveQuery(() => (ready ? db().memoryProposals.where("status").equals("pending").count() : 0), [ready]);

  // Check-in reminders: a system notification at the member's times, while the app is open.
  useEffect(() => {
    if (!ready) return;
    const tick = async () => {
      const d = db();
      const [settings, todays] = await Promise.all([d.settings.get("settings"), d.checkins.where("date").equals(new Date().toLocaleDateString("en-CA")).toArray()]);
      if (!settings?.reminders?.notify) return;
      const p = dueCheckin(settings, todays);
      if (p) notifyOnce(p);
    };
    void tick();
    const i = setInterval(tick, 60000);
    return () => clearInterval(i);
  }, [ready]);

  const active = (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));

  if (!ready || profile === null) {
    return <div className="min-h-screen bg-ink" />;
  }

  return (
    <CrisisProvider>
      <div className="min-h-screen bg-ink">
        {demo && (
          <div className="sticky top-0 z-40 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-gold px-4 py-1.5 text-[12px] font-semibold tracking-[0.06em] text-[#14110A]">
            <span className="hidden sm:inline">Demo · Marcus Bell (fictional)</span>
            <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 whitespace-nowrap">
              <button className="underline underline-offset-2" onClick={async () => { const { default: Dexie } = await import("dexie"); await Dexie.delete(DEMO_DB); window.location.href = "/app?demo=1"; }}><span className="sm:hidden">Reset</span><span className="hidden sm:inline">Reset demo</span></button>
              <button className="underline underline-offset-2" onClick={() => { setDemo(false); window.location.href = "/app"; }}><span className="sm:hidden">Exit</span><span className="hidden sm:inline">Exit demo</span></button>
              <button className="hidden underline underline-offset-2 sm:inline" onClick={() => { window.location.href = "/"; }}>Back to site</button>
              <a className="rounded-full bg-[#14110A] px-3 py-1 text-gold no-underline" href={C.offers[0].url} target="_blank" rel="noopener noreferrer">Book a call with Clifford ↗</a>
            </span>
          </div>
        )}

        {/* Desktop sidebar */}
        <aside className={cx("fixed bottom-0 left-0 hidden w-[248px] flex-col overflow-y-auto border-r border-line bg-ink px-5 py-7 lg:flex", demo ? "top-[30px]" : "top-0")}>
          <Wordmark href="/" compact />
          <nav className="mt-12 space-y-1" aria-label="Main">
            {NAV.filter((n) => !n.mobileOnly).map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href, n.exact) ? "page" : undefined}
                className={cx("flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-[15px] transition",
                  active(n.href, n.exact) ? "bg-surface text-fg" : "text-sub hover:bg-surface/60 hover:text-fg")}>
                <n.icon className={cx("h-[18px] w-[18px]", active(n.href, n.exact) ? "text-gold" : "")} strokeWidth={1.75} />
                <span className="flex-1">{n.label}</span>
              </Link>
            ))}
          </nav>
          <nav className="mt-8 space-y-0.5 border-t border-line pt-6" aria-label="More">
            {SECONDARY.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}
                className={cx("flex min-h-[38px] items-center gap-3 rounded-lg px-3 text-[13px] transition",
                  active(n.href) ? "text-fg" : "text-muted hover:text-sub")}>
                <n.icon className="h-4 w-4" strokeWidth={1.75} />
                <span className="flex-1">{n.label}</span>
                {n.href === "/app/commitments" && !!dueCount && <span className="rounded-full bg-gold/15 px-2 text-[11px] font-semibold text-gold">{dueCount}</span>}
                {n.href === "/app/card" && !!pending && <span className="rounded-full bg-gold/15 px-2 text-[11px] font-semibold text-gold">{pending}</span>}
              </Link>
            ))}
          </nav>
          <div className="mt-auto" />
          <OfferSidebar />
          <Link href="/" className="mb-3 flex min-h-[38px] items-center gap-2 rounded-lg px-3 text-[13px] text-muted hover:text-sub">← Back to site</Link>
          <div className="flex items-center gap-3 rounded-xl border border-line p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/clifford-avatar.jpg" alt="" className="h-9 w-9 rounded-full object-cover grayscale" />
            <div className="min-w-0 text-[12px] leading-tight">
              <p className="font-semibold text-fg">Clifford&apos;s method</p>
              <p className="truncate text-muted">AI corner · not Clifford</p>
            </div>
          </div>
        </aside>

        <main className="pb-28 lg:pb-16 lg:pl-[248px]">
          <div className="mx-auto max-w-read px-5 pt-6 md:px-10 md:pt-12">
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <Wordmark href="/" compact />
            </div>
            {(profile && profile.onboarded) || demo ? <Suspense fallback={null}>{children}</Suspense> : <Onboarding />}
          </div>
        </main>

        {/* Mobile bottom nav */}
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          <div className="mx-auto grid max-w-md grid-cols-5">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href, n.exact) ? "page" : undefined}
                className={cx("relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active(n.href, n.exact) ? "text-gold" : "text-muted")}>
                <n.icon className="h-5 w-5" strokeWidth={1.75} />
                {n.label}
                {n.href === "/app/me" && !!(dueCount || pending) && <span className="absolute right-[28%] top-2 h-2 w-2 rounded-full bg-gold" aria-label="Needs attention" />}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </CrisisProvider>
  );
}
