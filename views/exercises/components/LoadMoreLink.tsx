"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui/Button";

// Set on click, read once the new cards have rendered.
let pendingFocus: number | null = null;

export function LoadMoreLink({ href, nextIndex }: { href: string; nextIndex: number }) {
	return (
		<ButtonLink
			intent="secondary"
			scroll={false}
			href={href}
			onClick={() => {
				pendingFocus = nextIndex;
			}}
		>
			Load more exercises
		</ButtonLink>
	);
}

/** After Load more, moves focus to the first card that just appeared. */
export function FocusNewResults({ count }: { count: number }) {
	useEffect(() => {
		if (pendingFocus === null || count <= pendingFocus) return;
		const cards = document.querySelectorAll<HTMLElement>("[data-results] > li > a");
		cards[pendingFocus]?.focus();
		pendingFocus = null;
	}, [count]);
	return null;
}