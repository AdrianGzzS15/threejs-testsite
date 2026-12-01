"use client";

import { cx } from "class-variance-authority";
import { useState } from "react";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { getExercise } from "@/lib/data/exercises";
import type { SessionItem } from "@/lib/types/session";

const VIEWS = ["front", "side"] as const;

/** Left column (§H.2): demo still with a Front/Side toggle and the exercise cues. */
export function DemoPanel({ item, className }: { item: SessionItem; className?: string }) {
	const [view, setView] = useState<(typeof VIEWS)[number]>("front");
	const exercise = item.exerciseSlug ? getExercise(item.exerciseSlug) : undefined;

	return (
		<div className={cx("flex min-h-[240px] flex-col gap-5 rounded-[28px] border border-ink-800 bg-ink-900 p-6 sm:min-h-[520px]", className)}>
			{exercise ? (
				<>
					<div role="group" aria-label="Camera angle" className="flex gap-2 self-start">
						{VIEWS.map((v) => (
							<button
								key={v}
								type="button"
								aria-pressed={view === v}
								onClick={() => setView(v)}
								className="h-11 rounded-full border border-ink-700 px-4 text-sm font-semibold capitalize aria-pressed:bg-white aria-pressed:text-ink-950"
							>
								{v}
							</button>
						))}
					</div>
					<ImageSlot
						alt={`${exercise.image.alt}, ${view} view`}
						src={exercise.image.src}
						tone="#262626"
						caption={`${view} view`}
						rounded="rounded-[20px]"
						className="min-h-[200px] flex-1 sm:min-h-[320px]"
					/>
					<ul aria-label="Cues" className="flex flex-wrap gap-2">
						{exercise.cues.map((cue) => (
							<li key={cue} className="rounded-full bg-white/10 px-4 py-2 text-[14px]">
								{cue}
							</li>
						))}
					</ul>
				</>
			) : (
				<figure className="flex flex-1 flex-col items-center justify-center gap-3 rounded-[20px] bg-ink-850">
					<svg aria-hidden="true" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-ink-600">
						<circle cx="12" cy="5" r="2" />
						<path d="M12 7v7m0 0-3 6m3-6 3 6M7 10h10" />
					</svg>
					<figcaption className="font-mono text-sm text-ink-400">No demo for this movement</figcaption>
				</figure>
			)}
		</div>
	);
}
