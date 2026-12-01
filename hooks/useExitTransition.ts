"use client";

import { type AnimationEvent, useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Keeps the old value on screen while its exit animation plays (§L).
 *
 * When `keyOf(value)` changes, `shown` stays the previous value and `exiting` is
 * true until that element's own `animationend` fires; then `shown` catches up and
 * the new value mounts (give it `key={…}` so its enter animation plays). While the
 * key is unchanged, `shown` is the live value. Nothing (`null`, `undefined`,
 * `false`) has no exit, and reduced motion skips exits entirely.
 */
export function useExitTransition<T>(value: T, keyOf: (v: T) => unknown = (v) => v) {
	const reduced = usePrefersReducedMotion();
	const key = keyOf(value);
	const [settled, setSettled] = useState({ key, value });
	const [leaving, setLeaving] = useState<{ value: T } | null>(null);

	// Adjusting state while rendering, so the old value never flashes off for a frame.
	if (settled.key !== key) {
		setSettled({ key, value });
		const old = settled.value;
		if (!reduced && leaving === null && old != null && old !== false) setLeaving({ value: old });
	}

	// Backstop for when animationend never comes (a hidden tab, an unmounted node).
	useEffect(() => {
		if (!leaving) return;
		const id = setTimeout(() => setLeaving(null), 600);
		return () => clearTimeout(id);
	}, [leaving]);

	return {
		shown: leaving ? leaving.value : value,
		exiting: leaving !== null,
		/** Put on the exiting element. Ignores animations bubbling up from children. */
		onAnimationEnd: (event: AnimationEvent) => {
			if (event.target === event.currentTarget) setLeaving(null);
		},
	};
}
