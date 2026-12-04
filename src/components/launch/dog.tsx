"use client";

import { useEffect, useRef, useState } from "react";

/** Sniffly the beagle: eyes follow the cursor, click the nose for a woof. */
export function SnifflyDog({ className = "h-40 w-40" }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [woof, setWoof] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      const el = svg.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.45);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 220);
      setLook({ x: (dx / d) * 2.4 * k, y: (dy / d) * 2.2 * k });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  function bark() {
    setWoof(true);
    setTimeout(() => setWoof(false), 1100);
  }

  return (
    <div className="relative inline-block select-none">
      {woof && (
        <span className="font-hand slide-in absolute -right-6 -top-6 z-10 rotate-6 rounded-2xl rounded-bl-sm bg-white px-3 py-1 text-[22px] leading-none text-ink shadow-[0_10px_20px_-10px_rgba(26,23,20,.4)] ring-1 ring-line">
          woof!
        </span>
      )}
      <svg
        ref={svg}
        viewBox="0 0 64 64"
        className={`${className} wiggle cursor-pointer`}
        role="img"
        aria-label="Sniffly the beagle. Click its nose."
        onClick={bark}
      >
        <path d="M15 17C6 19 3 35 9 44c4 5 10 2 10-5Z" fill="var(--ink)" />
        <path d="M49 17c9 2 12 18 6 27-4 5-10 2-10-5Z" fill="var(--ink)" />
        <ellipse cx="32" cy="32" rx="18" ry="19" fill="var(--brand)" />
        <path d="M29 14c1.5-1 4.5-1 6 0l-1 16h-4Z" fill="var(--paper)" opacity="0.9" />
        <ellipse cx="32" cy="41.5" rx="10.5" ry="8" fill="var(--paper)" />
        {/* eyes: white sclera, pupils follow the cursor */}
        {[24.5, 39.5].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="29" r="3.6" fill="#fff" />
            <circle cx={cx + look.x * 0.6} cy={29 + look.y * 0.6} r="2.3" fill="var(--ink)" />
            <circle cx={cx + look.x * 0.6 + 0.7} cy={28.2 + look.y * 0.6} r="0.7" fill="#fff" />
          </g>
        ))}
        <g className={woof ? "nose-bump" : ""} style={{ transformOrigin: "32px 40px" }}>
          <path d="M27 37.2q5-3 10 0-.6 4.6-5 5.6-4.4-1-5-5.6Z" fill="var(--ink)" />
          <path d="M32 42.8v2.4" stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
