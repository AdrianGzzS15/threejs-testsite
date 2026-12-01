"use client";

import { useEffect, useState } from "react";
import { cx } from "class-variance-authority";

/** Sticky "On this page" list; the section nearest the top of the viewport gets `aria-current`. */
export function GuideToc({ items }: { items: { id: string; heading: string }[] }) {
	const [current, setCurrent] = useState(items[0]?.id);

	useEffect(() => {
		const io = new IntersectionObserver(
			(entries) => {
				const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
				if (visible[0]) setCurrent(visible[0].target.id);
			},
			// A band across the upper part of the screen: a heading inside it is "being read".
			{ rootMargin: "-80px 0px -60% 0px" },
		);
		for (const { id } of items) {
			const el = document.getElementById(id);
			if (el) io.observe(el);
		}
		return () => io.disconnect();
	}, [items]);

	return (
		<nav aria-labelledby="toc-title" className="lg:sticky lg:top-24">
			<h2 id="toc-title" className="eyebrow text-ink-500">
				On this page
			</h2>
			<ol className="mt-3 flex flex-col border-l border-ink-150">
				{items.map((item) => (
					<li key={item.id}>
						<a
							href={`#${item.id}`}
							aria-current={current === item.id ? "location" : undefined}
							className={cx(
								"-ml-px flex min-h-11 items-center border-l-2 pl-4 text-sm transition-colors duration-200",
								current === item.id ? "border-ink-950 font-semibold text-ink-950" : "border-transparent text-ink-500 hover:text-ink-950",
							)}
						>
							{item.heading}
						</a>
					</li>
				))}
			</ol>
		</nav>
	);
}
