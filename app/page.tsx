import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mic, AlignLeft, Flag, BookOpen, Dumbbell, Lock } from "lucide-react";
import { coachConfig as C } from "@/config/coach.config";
import { Wordmark } from "@/components/Wordmark";

export const metadata = { title: "The Training Room · Your cornerman between rounds" };

const steps = [
  { icon: Mic, name: "Speak", body: "Open it and talk. Typing is there when you need it." },
  { icon: AlignLeft, name: "Get the summary", body: "Your words as clear bullet points, one question to think about, and your next step." },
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
          <p className="label">Executive coach for leaders</p>
          <h1 className="h-display mt-6 text-[52px] sm:text-[68px] lg:text-[84px]">Your cornerman,<br /><em className="text-gold">between rounds.</em></h1>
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
          <div className="relative border border-line bg-[radial-gradient(circle_at_50%_40%,rgba(233,185,73,0.12),transparent_65%)] px-10 pb-12 pt-10">
            <div className="stage-photo relative [container-type:inline-size] rotate-[3deg] overflow-hidden border-[3px] border-gold shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] transition duration-500 hover:rotate-[1.5deg]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/clifford-stage.jpg" alt="Clifford Starks speaking on stage" className="block aspect-[424/600] w-full object-cover object-top" />
              <div className="absolute inset-x-0 bottom-0 px-[22px] pb-6">
                <span className="mb-3.5 block h-0.5 w-9 bg-gold" />
                <p className="whitespace-nowrap font-serif text-[clamp(26px,9.4cqw,36px)] leading-none tracking-[-0.02em] text-fg [text-shadow:0_2px_18px_rgba(0,0,0,.85)]">Clifford <em className="italic text-gold">Starks</em></p>
                <p className="mt-3 text-[10.5px] font-semibold uppercase leading-[1.7] tracking-[0.16em] text-sub">Executive coach</p>
              </div>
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
        <ol className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-6 xl:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.name} className={`bg-ink p-7 ${i < 3 ? "sm:col-span-2" : "sm:col-span-3"} xl:col-span-1`}>
              <div className="flex items-center justify-between"><span className="font-serif text-[15px] text-gold-deep">{i + 1}</span><s.icon className="h-5 w-5 text-gold" strokeWidth={1.5} /></div>
              <h3 className="mt-8 font-serif text-[22px] leading-tight">{s.name}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-sub">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line bg-surface/40">
        <div className="mx-auto grid max-w-[1160px] items-center gap-14 px-6 py-24 md:px-10 md:py-28 lg:grid-cols-2">
          <div>
            <p className="label">The journey</p>
            <div className="relative mt-5 grid grid-cols-3 gap-3 lg:max-w-[420px]">
              {[
                ["/images/clifford-cage.jpg", "Clifford Starks in the cage before a professional fight", "01", "Wrestler to fighter", "D1 at Arizona State. In the UFC within a year."],
                ["/images/clifford-strike.jpg", "Clifford Starks throwing a punch during a fight", "02", "The pro years", "UFC and Bellator, from 2009 to 2017."],
                ["/images/clifford-portrait.jpg", "Portrait of Clifford Starks", "03", "The coach", "Now in the corner for founders and CEOs."],
              ].map(([src, alt, n, title, line]) => (
                <figure key={src} className="m-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={alt} className="photo-duo aspect-square w-full border border-line object-cover" />
                  <figcaption className="mt-4 text-center">
                    <span className="relative z-10 mx-auto grid h-7 w-7 place-items-center rounded-full border border-gold-deep bg-ink font-serif text-[13px] text-gold">{n}</span>
                    <span className="mt-2 block text-[13px] font-semibold text-fg">{title}</span>
                    <span className="mt-1 block text-[12px] leading-snug text-muted">{line}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div>
            <p className="label">About Clifford</p>
            <h2 className="h-display mt-5 text-[40px] md:text-[54px]">In your corner when the pressure is on.</h2>
            <blockquote className="mt-8 border-l-2 border-gold pl-6 font-serif text-[24px] leading-snug md:text-[28px]">
              &ldquo;A good cornerman sees things you can miss while you&apos;re in it.&rdquo;
            </blockquote>
            <p className="mt-8 text-lg leading-relaxed text-sub">
              Author of <span className="text-fg">The Fighter&apos;s Formula</span>. He knows what it takes to set an audacious goal and hit it under pressure.
              Today he brings that to founders and CEOs, through the hard decisions and conversations that come with building something that matters.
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
