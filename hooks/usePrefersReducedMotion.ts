"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

// No matchMedia (jsdom, very old browsers) counts as reduced: nothing to animate with.
const hasMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

function subscribe(onChange: () => void) {
  if (!hasMatchMedia()) return () => {};
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return !hasMatchMedia() || window.matchMedia(QUERY).matches;
}

/** Server snapshot is `false`, so SSR markup is the full-motion-ready (but static) page. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
