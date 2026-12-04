// Hand-drawn SVG scribbles. `pathLength=1` lets the .draw CSS animate them in.

export function Squiggle({ className = "", color = "var(--brand)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 200 14" className={`draw ${className}`} fill="none" aria-hidden="true" preserveAspectRatio="none">
      <path
        pathLength={1}
        d="M2 9c12-8 22 6 34-1s22 5 34-1 22 5 34-1 22 5 34-1 22 5 26 0"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Scribble({ className = "", color = "var(--brand)" }: { className?: string; color?: string }) {
  // A loose, slightly overshooting loop to "circle" a word.
  return (
    <svg viewBox="0 0 220 90" className={`draw ${className}`} fill="none" aria-hidden="true" preserveAspectRatio="none">
      <path
        pathLength={1}
        d="M196 20C170-2 70-6 28 22 2 40 6 70 52 80c50 11 130 4 158-22 14-14 6-34-22-46C168 3 120-2 86 6"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Arrow({
  className = "",
  color = "var(--ink)",
  flip = false,
}: {
  className?: string;
  color?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 90 70"
      className={`draw ${className}`}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <path pathLength={1} d="M4 8c30-6 66 6 70 40" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <path pathLength={1} d="M58 40l16 10 6-18" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Sparkle({ className = "", color = "var(--butter)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" fill={color} />
    </svg>
  );
}
