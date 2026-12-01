"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./usePrefersReducedMotion";

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Counts from 0 to `target` once, on mount (§L summary count-up).
 * Client-only: the lazy initial state reads matchMedia, so only use it in UI that
 * never server-renders (the completion summary appears after a session ends).
 */
export function useCountUp(target: number, ms = 800): number {
	const [t, setT] = useState(() => (prefersReducedMotion() ? 1 : 0));

	useEffect(() => {
		if (prefersReducedMotion()) return;
		let raf = 0;
		let start: number | undefined;
		const tick = (now: number) => {
			start ??= now;
			const p = Math.min(1, (now - start) / ms);
			setT(p);
			if (p < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [ms]);

	return t === 1 ? target : target * easeOutCubic(t);
}
