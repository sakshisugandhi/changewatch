"use client";

import { useEffect } from "react";

/**
 * Makes in-page links (<a href="#join"> etc.) scroll smoothly to their section
 * WITHOUT adding "#join" to the address bar. Renders nothing.
 */
export function SmoothAnchors() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function onClick(e: MouseEvent) {
      // Leave new-tab / modified clicks alone.
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;

      const id = link.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!id || !target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

      // Landing on the signup block? Put the cursor in the email box.
      if (id === "join") {
        window.setTimeout(
          () => target.querySelector<HTMLInputElement>('input[type="email"]')?.focus({ preventScroll: true }),
          reduce ? 0 : 700
        );
      }
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
