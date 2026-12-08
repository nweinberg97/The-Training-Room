"use client";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarCheck, Headphones, PlayCircle } from "lucide-react";
import { coachConfig as C } from "@/config/coach.config";
import { cx } from "./ui";

type Offer = (typeof C.offers)[number];
const ICON = { membership: CalendarCheck, course: PlayCircle, book: BookOpen, podcast: Headphones } as const;
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** One offer, as a card. */
export function OfferCard({ o, featured }: { o: Offer; featured?: boolean }) {
  const Icon = ICON[o.kind as keyof typeof ICON] ?? ArrowUpRight;
  return (
    <a href={o.url} {...ext} className={cx("group flex flex-col rounded-2xl border p-5 transition", featured ? "border-gold-deep bg-gradient-to-br from-gold/[0.10] to-transparent hover:border-gold" : "border-line bg-surface hover:border-gold-deep")}>
      <Icon className="h-5 w-5 text-gold" strokeWidth={1.5} />
      <p className={cx("mt-4 font-serif leading-tight", featured ? "text-[24px]" : "text-[20px]")}>{o.name}</p>
      <p className="mt-2 flex-1 text-[14px] leading-relaxed text-sub">{o.line}</p>
      <p className="mt-3 text-[12px] text-muted">{o.detail}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-gold">{o.cta} <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
    </a>
  );
}

/** A quiet, single-line nudge used at the end of flows. */
export function OfferNudge({ id, text }: { id: string; text: string }) {
  const o = C.offers.find((x) => x.id === id);
  if (!o) return null;
  return (
    <a href={o.url} {...ext} className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-line px-5 py-4 text-[14px] text-sub transition hover:border-gold-deep hover:text-fg">
      <span>{text}</span>
      <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-gold">{o.cta} <ArrowUpRight className="h-4 w-4" /></span>
    </a>
  );
}

/** Compact sidebar entry. */
export function OfferSidebar() {
  return (
    <Link href="/app/clifford" className="mb-3 block rounded-xl border border-gold-deep/60 bg-gold/[0.05] p-3 text-[13px] transition hover:border-gold">
      <p className="font-semibold text-fg">Work with Clifford</p>
      <p className="mt-0.5 text-muted">The Training Room, the course, the book</p>
    </Link>
  );
}
