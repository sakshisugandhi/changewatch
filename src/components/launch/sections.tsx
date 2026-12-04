import { Check, Link2, Plus } from "lucide-react";
import { SnifflyLogo, SnifflyMark } from "@/components/brand/logo";
import { SnifflyDog } from "./dog";
import { Reveal } from "./reveal";
import { WaitlistForm } from "./waitlist-form";

/* ---------------- Nav ---------------- */

export function LaunchNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-paper/75 backdrop-blur-md supports-[backdrop-filter]:bg-paper/60">
      <div className="mx-auto flex max-w-[1520px] items-center justify-between px-4 py-3.5 sm:px-6">
        <SnifflyLogo />
        <nav className="hidden items-center gap-8 text-[14px] text-ink-2 md:flex">
          <a href="#why" className="hover:text-ink">Why</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#roadmap" className="hover:text-ink">Today &amp; next</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
        </nav>
        <a
          href="#join"
          className="rounded-full bg-ink px-4 py-2 text-[13.5px] font-medium text-paper transition hover:bg-brand"
        >
          Join the waitlist
        </a>
      </div>
    </header>
  );
}

/* ---------------- Why: three quiet failures ---------------- */

const STORIES = [
  {
    when: "02:14",
    what: "A payments API renames `amount` to `total`.",
    then: "Checkout starts failing. Nothing in your logs says why.",
  },
  {
    when: "Mon 09:02",
    what: "A vendor edits one line in their docs: the endpoint you use is deprecated.",
    then: "No email goes out. You find out in six weeks.",
  },
  {
    when: "Fri 17:45",
    what: "A pricing page changes while you're offline.",
    then: "You notice at renewal.",
  },
];

export function Why() {
  return (
    <section id="why" className="scroll-mt-20 bg-ink py-28 text-paper">
      <div className="mx-auto max-w-[1520px] px-4 sm:px-6">
        <Reveal>
          <p className="mono text-[12px] uppercase tracking-[0.16em] text-butter">How it usually goes</p>
          <h2 className="font-display mt-4 max-w-[900px] text-[48px] leading-[1.02] sm:text-[72px]">
            Things change quietly. <em className="text-butter">You find out loudly.</em>
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {STORIES.map((s, i) => (
            <Reveal key={s.when} delay={i * 110}>
              <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-7">
                <p className="mono text-[13px] text-butter">{s.when}</p>
                <p className="mt-5 text-[19px] leading-snug text-paper">{s.what}</p>
                <p className="mt-auto pt-8 text-[15.5px] leading-relaxed text-paper/55">{s.then}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <p className="font-display mt-16 max-w-[760px] text-[30px] leading-snug text-paper/90 sm:text-[38px]">
            Sniffly checks on a schedule and tells you the moment it happens, with the exact lines that changed.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-[1520px] scroll-mt-20 space-y-32 px-4 py-28 sm:px-6">
      <Story
        kicker="01 · Point it"
        title={<>Pick an endpoint. <em className="text-brand">Choose what counts.</em></>}
        body="Watch a JSON API and name the fields that matter, or watch a web page and scope it to one CSS selector. Tell Sniffly which keys and elements to ignore, then pick how often it checks."
        points={["JSON fields or CSS selectors", "Custom ignore patterns", "Every 5 minutes up to daily"]}
        mock={<SetupMock />}
      />
      <Story
        flip
        kicker="02 · Get the diff"
        title={<>Not “something changed.” <em className="text-brand">This field, from this to that.</em></>}
        body="Alerts arrive with a clean before-and-after, by email, Slack or any webhook. Get them instantly or as one daily digest. Every version is kept, so you can look back at what changed and when."
        points={["Email, Slack or webhook", "Instant or daily digest", "Full version history"]}
        mock={<AlertMock />}
      />
    </section>
  );
}

function Story({
  kicker,
  title,
  body,
  points,
  mock,
  flip = false,
}: {
  kicker: string;
  title: React.ReactNode;
  body: string;
  points: string[];
  mock: React.ReactNode;
  flip?: boolean;
}) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
      <Reveal className={flip ? "lg:order-2" : ""}>
        <p className="mono text-[12px] uppercase tracking-[0.16em] text-brand-ink">{kicker}</p>
        <h3 className="font-display mt-4 text-[42px] leading-[1.04] text-ink sm:text-[58px]">{title}</h3>
        <p className="mt-6 max-w-[520px] text-[17px] leading-relaxed text-ink-2">{body}</p>
        <ul className="mt-6 space-y-2.5">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-[15.5px] text-ink">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-paper">
                <Check className="h-3 w-3" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal delay={120} className={flip ? "lg:order-1" : ""}>
        {mock}
      </Reveal>
    </div>
  );
}

function MockFrame({ children, tint }: { children: React.ReactNode; tint: string }) {
  return (
    <div className={`rounded-[32px] ${tint} p-4 sm:p-8`}>
      <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_24px_48px_-28px_rgba(26,23,20,0.35)] sm:p-6">
        {children}
      </div>
    </div>
  );
}

// Mirrors the real "Add monitor" form: name, URL, type, JSON paths, ignore keys, frequency.
function SetupMock() {
  return (
    <MockFrame tint="bg-butter-soft">
      <p className="text-[13px] font-semibold text-ink">New monitor</p>

      <p className="mt-4 text-[12px] text-ink-3">Name</p>
      <div className="mt-1.5 rounded-xl border border-line px-3 py-2.5 text-[13.5px] text-ink">Fieldnote plans API</div>

      <p className="mt-4 text-[12px] text-ink-3">URL</p>
      <div className="mono mt-1.5 flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-2.5 text-[13px] text-ink">
        <Link2 className="h-4 w-4 text-ink-3" />
        https://api.fieldnote.app/v2/plans
      </div>

      <p className="mt-4 text-[12px] text-ink-3">Monitor type</p>
      <div className="mt-1.5 grid grid-cols-2 rounded-xl bg-paper p-1 text-center text-[13px] text-ink-2">
        <span className="rounded-lg py-1.5">Webpage</span>
        <span className="rounded-lg bg-white py-1.5 font-medium text-ink shadow-sm">API</span>
      </div>

      <p className="mt-4 text-[12px] text-ink-3">JSON paths to watch</p>
      <div className="mono mt-1.5 rounded-xl border border-line px-3 py-2.5 text-[12.5px] leading-relaxed text-ink">
        plans.pro.price
        <br />
        plans.pro.features
      </div>

      <p className="mt-4 text-[12px] text-ink-3">Ignore keys</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {["requestId", "timestamp", "etag", "traceId"].map((k) => (
          <span key={k} className="mono rounded-md bg-paper-2 px-2 py-1 text-[12px] text-ink">
            {k}
          </span>
        ))}
      </div>

      <p className="mt-4 text-[12px] text-ink-3">Check frequency</p>
      <div className="mt-1.5 grid grid-cols-4 rounded-xl bg-paper p-1 text-center text-[12.5px] text-ink-2">
        {["5 min", "15 min", "Hourly", "Daily"].map((f, i) => (
          <span key={f} className={`rounded-lg py-1.5 ${i === 0 ? "bg-white font-medium text-ink shadow-sm" : ""}`}>
            {f}
          </span>
        ))}
      </div>
    </MockFrame>
  );
}

// The email, plus the webhook body (same shape Sniffly sends).
function AlertMock() {
  return (
    <MockFrame tint="bg-rose-soft">
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <SnifflyMark className="h-9 w-9" />
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-ink">
            Sniffly <span className="font-normal text-ink-3">· just now</span>
          </p>
          <p className="truncate text-[12.5px] text-ink-2">Change detected: Fieldnote plans API</p>
        </div>
      </div>
      <p className="mono mt-4 text-[11.5px] text-ink-3">api.fieldnote.app/v2/plans</p>
      <p className="mt-2 text-[13px] text-ink-2">
        <strong className="text-sage">+1 added</strong> &nbsp;·&nbsp; <strong className="text-rose">−2 removed</strong>
      </p>
      <div className="mono mt-3 overflow-hidden rounded-xl border border-line text-[12px] leading-relaxed">
        <div className="bg-rose-soft px-3 py-1.5 text-rose">− plans.pro.price: 29</div>
        <div className="bg-sage-soft px-3 py-1.5 text-sage">+ plans.pro.price: 39</div>
        <div className="bg-rose-soft px-3 py-1.5 text-rose">− plans.pro.features[2]: &quot;Unlimited seats&quot;</div>
      </div>

      <p className="mt-5 text-[12px] text-ink-3">Or as a webhook</p>
      <pre className="mono mt-1.5 overflow-x-auto rounded-xl bg-ink p-3.5 text-[11.5px] leading-relaxed text-paper/80">
{`{
  "type": "change.detected",
  "monitorName": "Fieldnote plans API",
  "additions": 1,
  "deletions": 2,
  "preview": [ … ]
}`}
      </pre>
    </MockFrame>
  );
}

/* ---------------- Today & next (honest roadmap) ---------------- */

const TODAY = [
  "Watch JSON APIs: pick fields, ignore volatile keys",
  "Watch web pages: scope with a CSS selector, strip elements",
  "Checks every 5 minutes, 15 minutes, hourly or daily",
  "Every version kept, with a diff for each change",
  "Alerts by email, Slack or any webhook, instant or daily digest",
  "Broken monitors are flagged, not silently skipped",
];

const NEXT = [
  "Private APIs with auth headers",
  "Alert rules: “price below X”, “field removed”",
  "Plain-English summaries of each change",
  "JavaScript-heavy pages",
  "Team workspaces and shared feeds",
];

export function TodayNext() {
  return (
    <section id="roadmap" className="mx-auto max-w-[1520px] scroll-mt-20 px-4 pb-28 sm:px-6">
      <Reveal>
        <h2 className="font-display max-w-[860px] text-[46px] leading-[1.03] text-ink sm:text-[66px]">
          What&apos;s real today, <em className="text-brand">and what&apos;s next.</em>
        </h2>
        <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed text-ink-2">
          No vapourware on this page. The left column already works.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Reveal>
          <div className="h-full rounded-3xl border border-ink bg-white p-8">
            <p className="mono text-[12px] uppercase tracking-[0.16em] text-sage">Works today</p>
            <ul className="mt-6 space-y-4">
              {TODAY.map((t) => (
                <li key={t} className="flex items-start gap-3 text-[16.5px] leading-snug text-ink">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage text-white">
                    <Check className="h-3 w-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="h-full rounded-3xl border border-dashed border-ink/30 p-8">
            <p className="mono text-[12px] uppercase tracking-[0.16em] text-ink-3">Building next</p>
            <ul className="mt-6 space-y-4">
              {NEXT.map((t) => (
                <li key={t} className="flex items-start gap-3 text-[16.5px] leading-snug text-ink-2">
                  <span className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-dashed border-ink/40" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[14.5px] leading-relaxed text-ink-3">
              Need something that isn&apos;t here? Message me on{" "}
              <a
                href="https://x.com/SakshiSugandhi"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline underline-offset-4"
              >
                X
              </a>
              . What people ask for decides what comes first.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */

const FAQS = [
  {
    q: "When does Sniffly launch?",
    a: "Soon. People on the waitlist get in first, in small batches, earliest sign-ups first. You'll get one email when your invite is ready.",
  },
  {
    q: "What can it watch?",
    a: "Public JSON APIs and public web pages. For APIs you pick the JSON fields to watch and the keys to ignore. For pages you scope the check with a CSS selector and strip out anything noisy.",
  },
  {
    q: "How does it avoid false alarms?",
    a: "Before comparing two versions, Sniffly removes everything you've marked as noise: timestamps, request IDs, tokens, counters, rotating elements. If only noise changed, you hear nothing.",
  },
  {
    q: "Does it work with private APIs or logged-in pages?",
    a: "Not yet. Private APIs with auth headers are the first thing on the roadmap. JavaScript-heavy pages come after that.",
  },
  {
    q: "How will I be alerted?",
    a: "By email with a clean before-and-after diff. You can also send alerts to Slack or any webhook, and choose between instant alerts and one daily digest.",
  },
  {
    q: "What will it cost?",
    a: "Pricing isn't final yet. People on the waitlist hear about it first.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-28 sm:px-6">
      <Reveal>
        <h2 className="font-display text-center text-[46px] leading-none text-ink sm:text-[60px]">Questions</h2>
      </Reveal>
      <Reveal delay={100}>
        <div className="mt-12 divide-y divide-line border-y border-line">
          {FAQS.map((f, i) => (
            <details key={f.q} className="faq group py-5">
              <summary className="flex cursor-pointer list-none items-center gap-5 text-left">
                <span className="mono text-[12px] text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 text-[17px] font-medium text-ink">{f.q}</span>
                <Plus className="faq-icon h-5 w-5 shrink-0 text-ink-3 transition-transform" />
              </summary>
              <p className="pl-[44px] pr-8 pt-3 text-[15.5px] leading-relaxed text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Final CTA + footer ---------------- */

export function FinalCta() {
  return (
    <section id="join" className="scroll-mt-20 px-4 pb-16 sm:px-6">
      <div className="relative mx-auto max-w-[1520px] overflow-hidden rounded-[40px] bg-brand px-6 pb-20 pt-16 text-center sm:px-12">
        <div className="pointer-events-none absolute -left-16 -top-16 h-72 w-72 rounded-full bg-butter/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-ink/25 blur-3xl" />

        <Reveal>
          <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-paper shadow-[0_18px_34px_-14px_rgba(26,23,20,0.5)]">
            <SnifflyDog className="h-20 w-20" />
          </div>
          <h2 className="font-display relative mx-auto mt-8 max-w-[860px] text-[50px] leading-[0.98] text-paper sm:text-[80px]">
            Stop finding out from your users.
          </h2>
          <p className="relative mx-auto mt-5 max-w-[520px] text-[17px] text-paper/85">
            Join the waitlist and be first in when Sniffly launches.
          </p>
          <div className="relative mt-9 flex justify-center [&_p]:text-paper/75">
            <WaitlistForm source="footer" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function LaunchFooter() {
  return (
    <footer className="mx-auto max-w-[1520px] px-4 pb-10 sm:px-6">
      <div className="border-t border-dashed border-ink/20 pt-8">
        <div className="flex flex-col items-center justify-between gap-5 text-[13.5px] text-ink-3 sm:flex-row">
          <div className="flex items-center gap-3">
            <SnifflyLogo />
            <span className="hidden sm:inline">· APIs change. Sniffly notices.</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href="#faq" className="hover:text-ink">FAQ</a>
            <a href="https://x.com/SakshiSugandhi" target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              Say hi on X
            </a>
          </div>
        </div>
        <p className="mt-8 text-center text-[14px] text-ink-3 sm:text-right">
          © {new Date().getFullYear()} Sniffly · Made by{" "}
          <a
            href="https://x.com/SakshiSugandhi"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 transition hover:decoration-brand"
          >
            Sakshi Sugandhi
          </a>
        </p>
      </div>
    </footer>
  );
}
