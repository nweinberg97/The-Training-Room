"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Home, Layers, Target, UserRound, IdCard, FileText, Settings2 } from "lucide-react";
import { db, isDemo, setDemo } from "@/lib/db";
import { CrisisProvider, cx } from "@/components/ui";
import { Onboarding } from "@/components/Onboarding";
import { Wordmark } from "@/components/Wordmark";
import { registerSW } from "@/lib/sw";

const NAV = [
  { href: "/app", label: "Corner", icon: Home, exact: true },
  { href: "/app/situations", label: "Situations", icon: Layers },
  { href: "/app/commitments", label: "Moves", icon: Target },
  { href: "/app/card", label: "Corner Card", icon: IdCard, desktopOnly: true },
  { href: "/app/brief", label: "Walk-in Brief", icon: FileText, desktopOnly: true },
  { href: "/app/settings", label: "Settings", icon: Settings2, desktopOnly: true },
  { href: "/app/me", label: "Me", icon: UserRound, mobileOnly: true },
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

  const active = (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));

  if (!ready || profile === null) {
    return <div className="min-h-screen bg-ink" />;
  }

  return (
    <CrisisProvider>
      <div className="min-h-screen bg-ink">
        {demo && (
          <div className="sticky top-0 z-40 flex items-center justify-center gap-3 bg-gold px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#14110A]">
            Demo mode · Maya Chen (fictional)
            <button className="underline underline-offset-2" onClick={() => { setDemo(false); window.location.reload(); }}>Exit</button>
          </div>
        )}

        {/* Desktop sidebar */}
        <aside className={cx("fixed bottom-0 left-0 hidden w-[248px] flex-col border-r border-line bg-ink px-5 py-7 lg:flex", demo ? "top-[30px]" : "top-0")}>
          <Wordmark href="/" compact />
          <nav className="mt-12 space-y-1" aria-label="Main">
            {NAV.filter((n) => !n.mobileOnly).map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href, n.exact) ? "page" : undefined}
                className={cx("flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[15px] transition",
                  active(n.href, n.exact) ? "bg-surface text-fg" : "text-sub hover:bg-surface/60 hover:text-fg")}>
                <n.icon className={cx("h-[18px] w-[18px]", active(n.href, n.exact) ? "text-gold" : "")} strokeWidth={1.75} />
                <span className="flex-1">{n.label}</span>
                {n.href === "/app/commitments" && !!dueCount && <span className="rounded-full bg-gold/15 px-2 text-[11px] font-semibold text-gold">{dueCount}</span>}
                {n.href === "/app/card" && !!pending && <span className="rounded-full bg-gold/15 px-2 text-[11px] font-semibold text-gold">{pending}</span>}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex items-center gap-3 rounded-xl border border-line p-3">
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
          <div className="mx-auto grid max-w-md grid-cols-4">
            {NAV.filter((n) => !n.desktopOnly).map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href, n.exact) ? "page" : undefined}
                className={cx("relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active(n.href, n.exact) ? "text-gold" : "text-muted")}>
                <n.icon className="h-5 w-5" strokeWidth={1.75} />
                {n.label}
                {n.href === "/app/commitments" && !!dueCount && <span className="absolute right-[30%] top-2 h-2 w-2 rounded-full bg-gold" aria-label={`${dueCount} due`} />}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </CrisisProvider>
  );
}
