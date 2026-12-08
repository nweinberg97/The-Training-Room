import Link from "next/link";

export function Wordmark({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-3 leading-none" aria-label="The Training Room home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon.svg" alt="" width={30} height={30} className="h-[30px] w-[30px] shrink-0" />
      <span className="flex flex-col">
        <span className="text-[15px] font-bold uppercase tracking-[0.2em] text-fg">{compact ? "Training Room" : "Clifford Starks"}</span>
        <span className="mt-1.5 text-[12px] font-medium tracking-[0.06em] text-gold">{compact ? "Between sessions" : "The Training Room"}</span>
      </span>
    </Link>
  );
}
