"use client";
import { PageHeader } from "@/components/ui";
import { OfferCard } from "@/components/Offers";
import { coachConfig as C } from "@/config/coach.config";

export default function WorkWithClifford() {
  const [membership, ...rest] = C.offers;
  return (
    <div className="animate-rise">
      <PageHeader label="Executive coach for leaders" title="Work with Clifford" />
      <div className="-mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/clifford-avatar.jpg" alt="Clifford Starks" className="h-16 w-16 rounded-full border border-line object-cover grayscale" />
        <p className="max-w-lg text-sub">This is your place between sessions with Clifford: say what's on your mind, see it organized, and keep doing the work on the goals that matter. Clifford is the coach in the room. Here&apos;s how to train with him directly.</p>
      </div>
      <div className="mt-10"><OfferCard o={membership} featured /></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">{rest.map((o) => <OfferCard key={o.id} o={o} />)}</div>
      <p className="mt-8 text-[12px] text-muted">Links open Clifford&apos;s own pages. This app never shares your data with them.</p>
    </div>
  );
}
