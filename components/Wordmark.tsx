import Link from "next/link";

export function Wordmark({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="group inline-flex flex-col leading-none" aria-label="The Training Room home">
      <span className="text-[15px] font-bold uppercase tracking-[0.2em] text-fg">{compact ? "Training Room" : "Clifford Starks"}</span>
      <span className="mt-1.5 text-[12px] font-medium tracking-[0.06em] text-gold">{compact ? "Your corner" : "The Training Room"}</span>
    </Link>
  );
}
