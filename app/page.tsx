import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mic, AlignLeft, Flag, BookOpen, Dumbbell, Lock } from "lucide-react";
import { coachConfig as C } from "@/config/coach.config";
import { Wordmark } from "@/components/Wordmark";

export const metadata = { title: "The Training Room · Your corner between rounds" };

const steps = [
  { icon: Mic, name: "Speak", body: "Open it and talk. Typing is there when you need it." },
  { icon: AlignLeft, name: "Get the summary", body: "What's at stake, where you're stuck, and your next move." },
  { icon: Flag, name: "Track your goals", body: "Pinned where you'll see them. Check in and watch them move." },
  { icon: BookOpen, name: "Review the log", body: "Daily and weekly summaries, ready for the live session." },
  { icon: Dumbbell, name: "Do the deep work", body: "Clifford's frameworks walk you through, one question at a time." },
];

export default function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-ink text-fg">
      <header className="mx-auto flex max-w-[1160px] items-center justify-between px-6 py-6 md:px-10">
        <Wordmark />
        <Link href="/app" className="border border-line px-5 py-2.5 text-[15px] transition hover:border-gold">Enter</Link>
      </header>
      <div className="mx-auto max-w-[1160px] px-6 md:px-10"><div className="h-px bg-line" /></div>

      <section className="mx-auto grid max-w-[1160px] items-center gap-14 px-6 pb-24 pt-16 md:grid-cols-[1.2fr_1fr] md:px-10 md:pt-24">
        <div className="animate-rise">
          <p className="label">Cornerman for leaders</p>
          <h1 className="h-display mt-6 text-[52px] sm:text-[68px] lg:text-[84px]">Your corner,<br /><em className="text-gold">between rounds.</em></h1>
          <p className="mt-8 max-w-[520px] text-lg leading-relaxed text-sub md:text-xl">
            Say what&apos;s happening. Get clear. Track the goals that matter and do the work between sessions with Clifford Starks&apos; Training Room.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/app?demo=0" className="group inline-flex min-h-[54px] items-center gap-3 bg-gold px-7 text-[16px] font-semibold text-[#14110A] transition hover:bg-gold-hi">
              Enter The Training Room <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link href="/app?demo=1" className="inline-flex min-h-[54px] items-center border border-line px-6 text-[15px] transition hover:border-gold">Try the demo</Link>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[360px]">
          <div className="relative border border-line bg-[radial-gradient(circle_at_50%_40%,rgba(233,185,73,0.12),transparent_65%)] px-10 pb-16 pt-10">
            <div className="stage-photo relative rotate-[3deg] overflow-hidden border-[3px] border-gold shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] transition duration-500 hover:rotate-[1.5deg]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/clifford-stage.jpg" alt="Clifford Starks speaking on stage" className="photo-duo block aspect-[424/600] w-full object-cover object-top" />
              <span className="glow" aria-hidden />
              <span className="ropes" aria-hidden><i /><i /><i /></span>
              <span className="post" aria-hidden />
              <span className="mark" aria-hidden>IN YOUR CORNER</span>
            </div>
            <div className="absolute -bottom-6 left-6 right-6 border border-line bg-surface/95 px-5 py-4 backdrop-blur">
              <p className="font-serif text-xl">Clifford Starks</p>
              <p className="mt-1 text-[13px] text-sub">Former UFC &amp; Bellator fighter · Coach to founders and CEOs</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-center gap-x-6 gap-y-3 px-6 py-6 text-[13px] tracking-[0.08em] text-sub md:text-[14px]">
          {C.coach.credentials.map((c, i) => (
            <span key={c} className="flex items-center gap-6">{i > 0 && <span className="text-gold" aria-hidden>✦</span>}{c}</span>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-[1160px] px-6 py-24 md:px-10 md:py-28">
        <p className="label">How it works</p>
        <h2 className="h-display mt-5 max-w-[680px] text-[40px] md:text-[54px]">Simple enough to use <em className="text-gold">in the moment.</em></h2>
        <ol className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.name} className="bg-ink p-7">
              <div className="flex items-center justify-between"><span className="font-serif text-[15px] text-gold-deep">{i + 1}</span><s.icon className="h-5 w-5 text-gold" strokeWidth={1.5} /></div>
              <h3 className="mt-8 font-serif text-[22px] leading-tight">{s.name}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-sub">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line bg-surface/40">
        <div className="mx-auto grid max-w-[1160px] items-center gap-14 px-6 py-24 md:grid-cols-2 md:px-10 md:py-28">
          <div>
            <div className="grid grid-cols-3 gap-3 sm:max-w-[420px]">
              {[
                ["/images/clifford-cage.jpg", "Clifford Starks in the cage before a professional fight", "In the cage"],
                ["/images/clifford-strike.jpg", "Clifford Starks throwing a punch during a fight", "UFC & Bellator"],
                ["/images/clifford-portrait.jpg", "Portrait of Clifford Starks", "Pro 2009–2017"],
              ].map(([src, alt, cap]) => (
                <figure key={src} className="m-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={alt} className="photo-duo aspect-square w-full max-w-[112px] border border-line object-cover" />
                  <figcaption className="mt-2 text-[12px] text-muted">{cap}</figcaption>
                </figure>
              ))}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:max-w-[420px]">
              <div className="bg-ink p-5"><p className="font-serif text-[40px] leading-none text-gold">UFC</p><p className="mt-2 text-[13px] leading-snug text-sub">Made it to the UFC within a year of setting the goal.</p></div>
              <div className="bg-ink p-5"><p className="font-serif text-[40px] leading-none text-gold">D1</p><p className="mt-2 text-[13px] leading-snug text-sub">NCAA Division I wrestler at Arizona State.</p></div>
            </div>
          </div>
          <div>
            <p className="label">About Clifford</p>
            <h2 className="h-display mt-5 text-[40px] md:text-[54px]">In your corner when the pressure is on.</h2>
            <blockquote className="mt-8 border-l-2 border-gold pl-6 font-serif text-[24px] leading-snug md:text-[28px]">
              &ldquo;A good cornerman sees things you can miss while you&apos;re in it.&rdquo;
            </blockquote>
            <p className="mt-8 text-lg leading-relaxed text-sub">
              NCAA Division I wrestler at Arizona State. Professional fighter in the UFC and Bellator. Author of <span className="text-fg">The Fighter&apos;s Formula</span>.
              Today he trains founders and CEOs through the hard decisions and conversations that come with building something that matters.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1160px] px-6 py-24 text-center md:px-10 md:py-28">
        <h2 className="h-display mx-auto max-w-[820px] text-[42px] md:text-[64px]">What&apos;s an audacious goal you&apos;re moving toward?</h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/app?demo=0" className="group inline-flex min-h-[54px] items-center gap-3 bg-gold px-7 text-[16px] font-semibold text-[#14110A] transition hover:bg-gold-hi">
            Enter The Training Room <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <a href="https://calendly.com/cliffordstarks/30min" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[54px] items-center gap-2 border border-line px-6 text-[15px] hover:border-gold">
            Not a member? Book a conversation <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <p className="mx-auto mt-10 flex max-w-md items-center justify-center gap-2 text-[13px] text-muted"><Lock className="h-3.5 w-3.5 text-gold-deep" /> Private by design. AI runs on your own Mac with Apple&apos;s open-source MLX.</p>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-[13px] text-muted md:px-10">
          <span>The Fighter&apos;s Formula · Clifford Starks</span>
          <span>Prototype preview · Methodology pending Clifford&apos;s confirmation</span>
        </div>
      </footer>
    </div>
  );
}
