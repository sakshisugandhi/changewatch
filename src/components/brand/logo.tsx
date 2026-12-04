import Link from "next/link";

/** Sniffly the beagle. Pure SVG so it stays crisp from favicon to hero. */
export function SnifflyMark({ className = "h-7 w-7", sniffing = false }: { className?: string; sniffing?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* floppy ears */}
      <path d="M15 17C6 19 3 35 9 44c4 5 10 2 10-5Z" fill="var(--ink)" />
      <path d="M49 17c9 2 12 18 6 27-4 5-10 2-10-5Z" fill="var(--ink)" />
      {/* head */}
      <ellipse cx="32" cy="32" rx="18" ry="19" fill="var(--brand)" />
      {/* blaze + muzzle */}
      <path d="M29 14c1.5-1 4.5-1 6 0l-1 16h-4Z" fill="var(--paper)" opacity="0.9" />
      <ellipse cx="32" cy="41.5" rx="10.5" ry="8" fill="var(--paper)" />
      {/* eyes */}
      <circle cx="24.5" cy="29" r="2.6" fill="var(--ink)" />
      <circle cx="39.5" cy="29" r="2.6" fill="var(--ink)" />
      <circle cx="25.3" cy="28.2" r="0.8" fill="#fff" />
      <circle cx="40.3" cy="28.2" r="0.8" fill="#fff" />
      {/* nose */}
      <path d="M27 37.2q5-3 10 0-.6 4.6-5 5.6-4.4-1-5-5.6Z" fill="var(--ink)" />
      <path d="M32 42.8v2.4" stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" />
      {sniffing && (
        <g className="sniff" stroke="var(--ink-3)" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M45 36q3 2 0 4" />
          <path d="M49 34.5q4.5 3.5 0 7" />
          <path d="M53 33q6 5 0 10" />
        </g>
      )}
    </svg>
  );
}

export function SnifflyLogo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-2" aria-label="Sniffly home">
      <SnifflyMark className="h-8 w-8 transition-transform group-hover:-rotate-6" />
      <span className="font-display text-[26px] leading-none text-ink">sniffly</span>
    </Link>
  );
}
