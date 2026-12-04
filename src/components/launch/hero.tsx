import { BadgeDollarSign, Code2, FileText, Rocket } from "lucide-react";
import { SnifflyDog } from "./dog";
import { Sparkle } from "./doodles";
import { NoiseDemo } from "./noise-demo";
import { WaitlistForm } from "./waitlist-form";

export function LaunchHero() {
  return (
    <section className="relative overflow-hidden px-4 pb-24 pt-12 sm:px-6 md:pt-16">
      {/* soft colour wash behind the headline */}
      <div className="pointer-events-none absolute left-1/2 top-[-120px] h-[560px] w-[1300px] max-w-full -translate-x-1/2 rounded-full bg-butter/25 blur-3xl" />
      <Sparkle className="wiggle absolute left-[8%] top-28 hidden h-7 w-7 md:max-[1699px]:block" />
      <Sparkle className="wiggle absolute right-[9%] top-44 hidden h-5 w-5 md:max-[1699px]:block" color="var(--brand)" />

      <SideCards />

      <div className="relative mx-auto flex max-w-[1500px] flex-col items-center text-center">
        <a
          href="#join"
          className="rise group inline-flex items-center gap-2 rounded-full border border-line bg-white/80 py-1 pl-1 pr-3.5 text-[12.5px] text-ink-2 shadow-sm backdrop-blur transition hover:border-ink/25"
        >
          <span className="rounded-full bg-butter px-2.5 py-0.5 text-[11.5px] font-semibold text-ink">Waitlist open</span>
          Change monitoring for APIs and web pages
          <span className="transition-transform group-hover:translate-x-0.5">→</span>
        </a>

        <h1
          className="rise font-display mt-8 text-[58px] leading-[0.93] text-ink sm:text-[88px] md:text-[112px] xl:text-[148px] 2xl:text-[156px]"
          style={{ animationDelay: "80ms" }}
        >
          APIs change.
          <span className="marker mx-auto mt-2 block w-fit px-2 italic text-brand">Sniffly notices.</span>
        </h1>

        <p
          className="rise mt-7 max-w-[820px] text-balance text-[17px] leading-relaxed text-ink-2 sm:text-[20px] xl:text-[23px] 2xl:text-[26px]"
          style={{ animationDelay: "160ms" }}
        >
          Point Sniffly at an endpoint or a web page. It ignores the noise (timestamps, tokens, request IDs) and tells
          you <span className="marker text-ink">the moment something real changes</span>.
        </p>

        <div className="rise mt-10 flex w-full justify-center" style={{ animationDelay: "240ms" }}>
          <WaitlistForm source="hero" />
        </div>
      </div>

      <div className="rise relative mx-auto mt-24 max-w-[1400px]" style={{ animationDelay: "380ms" }}>
        {/* beagle peeking over the demo window (hidden behind it, so no overlap with text) */}
        <div className="absolute -top-[84px] left-12 z-0 hidden md:block 2xl:left-20">
          <SnifflyDog className="h-28 w-28" />
        </div>
        <NoiseDemo />
      </div>
    </section>
  );
}

/**
 * Floating "alerts" that fill the empty space beside the headline on very wide
 * screens. Purely decorative, so hidden from assistive tech and below 1700px.
 */
function SideCards() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden min-[1700px]:block">
      <FloatCard className="left-[3%] top-[150px] -rotate-3" delay={0} tint="bg-butter" icon={<Code2 className="h-5 w-5" />} title="Field removed" sub="GET /v2/rates · fx.usd" when="just now" hot />
      <FloatCard className="left-[5%] top-[390px] rotate-2" delay={900} tint="bg-sage-soft text-sage" icon={<FileText className="h-5 w-5" />} title="Docs changed" sub="Auth guide · 2 lines edited" when="12 min ago" />
      <FloatCard className="right-[3%] top-[185px] rotate-3" delay={500} tint="bg-rose-soft text-rose" icon={<Rocket className="h-5 w-5" />} title="New release" sub="Changelog · v3.2.0" when="3 min ago" hot />
      <FloatCard
        className="right-[5%] top-[420px] -rotate-2"
        delay={1400}
        tint="bg-butter-soft text-brand-ink"
        icon={<BadgeDollarSign className="h-5 w-5" />}
        title="Price changed"
        sub={<><span className="line-through decoration-rose">$29</span> → <b className="text-ink">$39</b> / month</>}
        when="5 min ago"
      />
    </div>
  );
}

function FloatCard({
  className,
  delay,
  tint,
  icon,
  title,
  sub,
  when,
  hot = false,
}: {
  className: string;
  delay: number;
  tint: string;
  icon: React.ReactNode;
  title: string;
  sub: React.ReactNode;
  when: string;
  hot?: boolean;
}) {
  return (
    <div className={`absolute w-[270px] ${className}`}>
      <div
        className="bob flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-[0_22px_40px_-22px_rgba(26,23,20,0.4)]"
        style={{ animationDelay: `${delay}ms` }}
      >
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tint}`}>{icon}</span>
        <div className="min-w-0 flex-1 text-left">
          <p className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
            {title}
            {hot && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
          </p>
          <p className="truncate text-[12.5px] text-ink-2">{sub}</p>
        </div>
        <span className="shrink-0 self-start text-[11px] text-ink-3">{when}</span>
      </div>
    </div>
  );
}
