"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const DURATION_MS = 200; // matches --duration-base

/** Slides children marked `data-flip-id` from their old position whenever `order` changes. */
export function useFlip(listRef: RefObject<HTMLElement | null>, order: string) {
	const tops = useRef(new Map<string, number>());

	useLayoutEffect(() => {
		const list = listRef.current;
		if (!list) return;
		const reduce = prefersReducedMotion();
		const easing =
			getComputedStyle(list).getPropertyValue("--ease-out-expo").trim() || "ease-out";
		const next = new Map<string, number>();

		for (const el of list.querySelectorAll<HTMLElement>("[data-flip-id]")) {
			const id = el.dataset.flipId;
			if (!id) continue;
			const top = el.offsetTop;
			const previous = tops.current.get(id);
			next.set(id, top);
			if (reduce || previous === undefined || previous === top) continue;
			el.animate(
				[{ transform: `translateY(${previous - top}px)` }, { transform: "none" }],
				{ duration: DURATION_MS, easing },
			);
		}
		tops.current = next;
	}, [listRef, order]);
}