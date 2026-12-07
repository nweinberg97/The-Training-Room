import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock, Mic, Swords, Target, RotateCcw } from "lucide-react";
import { coachConfig as C } from "@/config/coach.config";
import { Wordmark } from "@/components/Wordmark";

export const metadata = { title: "The Training Room · Your corner between rounds" };

const loop = [
  { n: "01", name: "Bring", icon: Mic, head: "Talk it out the moment it happens.", body: "Open the app and speak. No forms, no prompts. Your corner turns it into what's at stake, where you're stuck, and what you might be avoiding." },
  { n: "02", name: "Train", icon: Swords, head: "Rehearse the conversation before it counts.", body: "Spar with a realistic counterpart: the co-founder, the board member, the direct report. Get notes from your corner between every round." },
  { n: "03", name: "Act", icon: Target, head: "Leave with one move and a date.", body: "Every situation ends in a specific commitment you choose. Applied knowledge, not more knowledge." },
  { n: "04", name: "Report", icon: RotateCcw, head: "Walk into the room ready.", body: "Report back on what happened. One tap builds your Walk-in Brief, a private version for Clifford and a short one for the room." },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink text-fg">
      {/* Header */}
      <header className="mx-auto flex max-w-[1240px] items-center justify-between px-6 py-6 md:px-10">
        <Wordmark />
        <nav className="hidden items-center gap-8 text-[15px] text-sub md:flex">
          <a href="#how" className="hover:text-fg">How it works</a>
          <a href="#spar" className="hover:text-fg">Spar</a>
          <a href="#clifford" className="hover:text-fg">About Clifford</a>
          <Link href="/app" className="border border-line px-5 py-2.5 text-fg transition hover:border-gold">Enter</Link>
        </nav>
        <Link href="/app" className="border border-line px-4 py-2 text-sm md:hidden">Enter</Link>
      </header>
      <div className="mx-auto max-w-[1240px] px-6 md:px-10"><div className="h-px bg-line" /></div>

      {/* Hero */}
      <section className="mx-auto grid max-w-[1240px] gap-14 px-6 pb-20 pt-16 md:grid-cols-[1.25fr_1fr] md:px-10 md:pt-24">
        <div className="animate-rise">
          <p className="label">Cornerman for leaders · Members only</p>
          <h1 className="h-display mt-6 text-[52px] sm:text-[68px] lg:text-[88px]">
            Your corner,<br /><em className="text-gold">between rounds.</em>
          </h1>
          <p className="mt-8 max-w-[560px] text-lg leading-relaxed text-sub md:text-xl">
            The Training Room meets for sixty minutes a week. The pressure doesn&apos;t. Bring the conversation you&apos;ve been putting off,
            rehearse it, commit to a move, and walk into the room ready.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/app" className="group inline-flex min-h-[52px] items-center gap-3 bg-gold px-7 text-[16px] font-semibold text-[#14110A] transition hover:bg-gold-hi">
              Enter The Training Room <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <a href="#how" className="inline-flex min-h-[52px] items-center px-2 text-[15px] text-sub underline-offset-4 hover:text-fg hover:underline">See how it works</a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[440px] md:mt-6">
          <div className="relative border border-line bg-[radial-gradient(circle_at_50%_40%,rgba(233,185,73,0.12),transparent_65%)] px-10 pb-16 pt-12">
            <div className="relative rotate-[4deg] border-[3px] border-gold shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] transition duration-500 hover:rotate-[2deg]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/clifford-stage.jpg" alt="Clifford Starks speaking on stage" className="block aspect-[432/796] max-h-[520px] w-full object-cover object-top" />
            </div>
            <div className="absolute -bottom-6 left-0 right-0 mx-6 border border-line bg-surface/95 px-5 py-4 backdrop-blur">
              <p className="font-serif text-xl">Clifford Starks</p>
              <p className="mt-1 text-[13px] text-sub">Former UFC &amp; Bellator fighter · Founder &amp; CEO coach</p>
            </div>
          </div>
        </div>
      </section>

      {/* Credential strip */}
      <section className="border-y border-line">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-6 gap-y-3 px-6 py-6 text-[13px] tracking-[0.08em] text-sub md:text-[14px]">
          {C.coach.credentials.map((c, i) => (
            <span key={c} className="flex items-center gap-6">
              {i > 0 && <span className="text-gold" aria-hidden>✦</span>}
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* 1 vs 167 */}
      <section className="mx-auto max-w-[1240px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-16 md:grid-cols-2 md:items-end">
          <div>
            <p className="label">The gap</p>
            <h2 className="h-display mt-5 text-[40px] md:text-[56px]">The fight doesn&apos;t happen in the room.</h2>
          </div>
          <p className="text-lg leading-relaxed text-sub">
            Members leave each session with clarity and a commitment. Then Monday happens: the board call, the hire that isn&apos;t working,
            the co-founder conversation that keeps sliding to next week. This is where a cornerman matters most, and where most coaching goes quiet.
          </p>
        </div>
        <div className="mt-16 grid gap-px overflow-hidden border border-line bg-line md:grid-cols-2">
          <div className="bg-ink p-10">
            <p className="font-serif text-[88px] leading-none text-fg/90">1<span className="text-3xl text-muted"> hr</span></p>
            <p className="mt-4 text-sub">In the room with Clifford and the other leaders, training it live.</p>
          </div>
          <div className="bg-surface p-10">
            <p className="font-serif text-[88px] leading-none text-gold">167<span className="text-3xl text-gold-deep"> hrs</span></p>
            <p className="mt-4 text-sub">Everywhere else. Where the decisions get made and the conversations happen. Now with a corner.</p>
          </div>
        </div>
      </section>

      {/* Loop */}
      <section id="how" className="border-t border-line bg-surface/40">
        <div className="mx-auto max-w-[1240px] px-6 py-24 md:px-10 md:py-28">
          <p className="label">How we train</p>
          <h2 className="h-display mt-5 max-w-[760px] text-[40px] md:text-[56px]">The same loop as the room. <em className="text-gold">Running all week.</em></h2>
          <div className="mt-16 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {loop.map((s) => (
              <div key={s.n} className="group bg-ink p-8 transition hover:bg-surface">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-2xl text-gold">{s.n}</span>
                  <s.icon className="h-5 w-5 text-gold-deep transition group-hover:text-gold" />
                </div>
                <p className="mt-10 text-[12px] font-semibold uppercase tracking-label text-sub">{s.name}</p>
                <h3 className="mt-3 font-serif text-[24px] leading-tight">{s.head}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-sub">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spar */}
      <section id="spar" className="mx-auto grid max-w-[1240px] gap-16 px-6 py-24 md:grid-cols-[1fr_1.1fr] md:items-center md:px-10 md:py-32">
        <div>
          <p className="label">The signature drill</p>
          <h2 className="h-display mt-5 text-[40px] md:text-[56px]">Spar the conversation <em className="text-gold">before it&apos;s real.</em></h2>
          <p className="mt-6 text-lg leading-relaxed text-sub">
            Three short rounds with a counterpart who pushes back the way real people do. Between rounds, your corner tells you what landed,
            what leaked, and what to try next, quoting your own words. You leave with your opening line, the pushback to expect, and a date.
          </p>
          <ul className="mt-8 space-y-3 text-[15px] text-sub">
            {["Co-founders, board members, investors, direct reports", "Moderate, challenging or high-pressure", "Coaching notes kept separate from the role-play"].map((t) => (
              <li key={t} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-gold" />{t}</li>
            ))}
          </ul>
        </div>
        <figure aria-label="Illustration of a Spar session" className="relative border border-line bg-surface p-6 shadow-[0_40px_100px_-40px_rgba(0,0,0,.9)] md:p-8">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-label">
            <span className="text-sub">Spar · Co-founder</span>
            <span className="text-gold">Round 2 of 3</span>
          </div>
          <div className="mt-6 space-y-4">
            <div className="max-w-[88%] border-l-2 border-line pl-4">
              <p className="text-[11px] uppercase tracking-label text-muted">Daniel · CTO</p>
              <p className="mt-1.5 font-serif text-[19px] leading-snug">So after six years, you&apos;re telling me I&apos;m not good enough to run the team I built?</p>
            </div>
            <div className="ml-auto max-w-[88%] border-r-2 border-gold-deep pr-4 text-right">
              <p className="text-[11px] uppercase tracking-label text-muted">You</p>
              <p className="mt-1.5 text-[16px] leading-relaxed text-sub">No. I&apos;m telling you the role has changed, and I&apos;ve decided we need a VP of Engineering who has run a team this size.</p>
            </div>
          </div>
          <div className="mt-8 border border-gold-deep/60 bg-ink/70 p-5">
            <p className="label">Your corner</p>
            <dl className="mt-4 space-y-3 text-[14px] leading-relaxed">
              <div><dt className="inline font-semibold text-fg">Landed: </dt><dd className="inline text-sub">&ldquo;I&apos;ve decided&rdquo; owns the call instead of floating it.</dd></div>
              <div><dt className="inline font-semibold text-fg">Leaked: </dt><dd className="inline text-sub">You skipped his question about the six years. He&apos;ll keep coming back to it.</dd></div>
              <div><dt className="inline font-semibold text-gold">Try next: </dt><dd className="inline text-sub">Name what he built first, then hold the line.</dd></div>
            </dl>
          </div>
          <figcaption className="mt-4 text-[11px] text-muted">Illustration. In the app every line is generated live by a local model.</figcaption>
        </figure>
      </section>

      {/* Clifford */}
      <section id="clifford" className="border-t border-line bg-surface/40">
        <div className="mx-auto grid max-w-[1240px] gap-16 px-6 py-24 md:grid-cols-2 md:px-10 md:py-32">
          <div>
            <p className="label">About Clifford</p>
            <h2 className="h-display mt-5 text-[44px] md:text-[64px]">In your corner when the pressure is on.</h2>
            <div className="mt-12 grid grid-cols-[1.1fr_1fr] gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/clifford-cage.jpg" alt="Clifford Starks in the cage before a professional fight" className="photo-duo aspect-[2/3] w-full border border-line object-cover" />
              <div className="flex flex-col gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/clifford-strike.jpg" alt="Clifford Starks throwing a punch during a fight" className="photo-duo aspect-square w-full border border-line object-cover" />
                <div className="flex flex-1 flex-col justify-end border border-line bg-ink p-5">
                  <p className="font-serif text-[40px] leading-none text-gold">&lt;1 yr</p>
                  <p className="mt-2 text-[13px] leading-snug text-sub">From setting the goal to fighting in the UFC.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <blockquote className="border-l-2 border-gold pl-6 font-serif text-[28px] leading-snug md:text-[34px]">
              &ldquo;A good cornerman sees things you can miss while you&apos;re in it.&rdquo;
              <footer className="mt-4 font-sans text-[13px] uppercase tracking-label text-sub">Clifford Starks</footer>
            </blockquote>
            <p className="mt-10 text-lg leading-relaxed text-sub">
              Clifford wrestled NCAA Division I at Arizona State and fought professionally in the UFC and Bellator. He made it to the UFC in under a year
              after setting the goal. Today he brings that discipline into rooms with founders and CEOs: getting clear on what matters, practising how to
              respond, and choosing a move you can follow through on.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-sub">
              His framework, <span className="text-fg">The Fighter&apos;s Formula</span>, is about turning pressure into power and winning without
              sacrificing what matters most.
            </p>
          </div>
        </div>
      </section>

      {/* Formula */}
      <section className="mx-auto max-w-[1240px] px-6 py-24 md:px-10 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label">Built on the method</p>
            <h2 className="h-display mt-5 text-[40px] md:text-[56px]">The Fighter&apos;s Formula.</h2>
          </div>
          <p className="max-w-[420px] text-sub">Your corner works your situations through Clifford&apos;s lenses, one sharp question at a time. Never all six at once. Only the one that fits.</p>
        </div>
        <ol className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {C.methodology.lenses.map((l, i) => (
            <li key={l.id} className="bg-ink p-8">
              <span className="font-serif text-[15px] text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-serif text-[28px]">{l.name}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-sub">{l.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Privacy */}
      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-6 py-20 md:grid-cols-[auto_1fr_1fr] md:items-center md:px-10">
          <Lock className="h-10 w-10 text-gold" strokeWidth={1.25} />
          <h2 className="h-display text-[34px] md:text-[44px]">What&apos;s said in your corner stays in your corner.</h2>
          <ul className="space-y-3 text-[15px] text-sub">
            <li>AI runs on your own Mac with Apple’s open-source MLX. Nothing is sent to OpenAI, Anthropic, Google or any cloud AI.</li>
            <li>Recordings are transcribed locally and discarded.</li>
            <li>Nothing reaches Clifford or the room unless you choose to share it.</li>
          </ul>
        </div>
      </section>

      {/* Who */}
      <section className="mx-auto max-w-[1240px] px-6 py-24 text-center md:px-10 md:py-32">
        <p className="label">Is this your corner?</p>
        <h2 className="h-display mx-auto mt-6 max-w-[900px] text-[44px] md:text-[72px]">What&apos;s an audacious goal you&apos;re moving toward?</h2>
        <p className="mx-auto mt-6 max-w-[620px] text-lg text-sub">
          For founders, CEOs and business owners in {C.program.name}, who want to win without sacrificing what matters most.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/app" className="group inline-flex min-h-[52px] items-center gap-3 bg-gold px-7 text-[16px] font-semibold text-[#14110A] transition hover:bg-gold-hi">
            Enter The Training Room <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <a href="https://calendly.com/cliffordstarks/30min" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] items-center gap-2 border border-line px-6 text-[15px] hover:border-gold">
            Not a member? Book a conversation <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-[13px] text-muted md:px-10">
          <span>The Fighter&apos;s Formula · Clifford Starks</span>
          <span>Prototype preview · Methodology content pending Clifford&apos;s confirmation</span>
        </div>
      </footer>
    </div>
  );
}
