"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion/usePrefersReducedMotion";

/**
 * Lightweight alternative to <Reveal> for card grids: fades every `[data-reveal]`
 * element in once as it scrolls into view. Only elements still below the fold are
 * hidden, and only after hydration, so there is no flash, no CLS and no-JS is unaffected.
 * Stagger comes from a `--reveal-index` custom property on each element.
 */
export function RevealObserver() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.reveal = "in";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.dataset.reveal = "pending";
      io.observe(el);
    }

    return () => io.disconnect();
  }, []);

  return null;
}
