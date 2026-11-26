"use client";

import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useWorkouts } from "@/hooks/useWorkouts";
import { DraftItem } from "./DraftItem";
import { DraftFooter } from "./DraftFooter";
import { useRef } from "react";
import { useFlip } from "@/hooks/useFlip";

export function DraftBuilder() {
	const { workouts, ready, dispatch } = useWorkouts();
	const { draft } = workouts;

	const listRef = useRef<HTMLOListElement>(null);

	useFlip(listRef, draft.items.map((item) => item.id).join());

	// The server and the first client render can't see localStorage, so both show this.
	if (!ready) return <DraftSkeleton />;

	return (
		<section
			aria-labelledby="draft-title"
			className="flex flex-col gap-8 rounded-[28px] bg-ink-50 p-8"
		>
			<h2 id="draft-title" className="sr-only">
				Draft workout
			</h2>

			<div className="flex flex-col gap-2">
				<label htmlFor="workout-name" className="text-sm font-medium">
					Workout name
				</label>
				<input
					id="workout-name"
					value={draft.name}
					onChange={(e) =>
						dispatch({ type: "RENAME_DRAFT", name: e.target.value })
					}
					maxLength={60}
					autoComplete="off"
					className="h-12 rounded-[14px] border border-ink-300 bg-white px-4 text-[15px] text-ink-950 hover:border-ink-950"
				/>
			</div>

			{draft.items.length === 0 ? (
				<EmptyState title="Your workout is empty.">
					<p className="-mt-3 text-[15px] text-ink-500">
						Add exercises from the library to build a session.
					</p>

					<ButtonLink href="/exercises" intent="primary" tone="light" size="sm">
						Browse exercises
					</ButtonLink>
				</EmptyState>
			) : (
                <>
                    <ol className="flex flex-col gap-3" ref={listRef}>
                        {draft.items.map((item, index) => (
                            <DraftItem
                                key={item.id}
                                item={item}
                                index={index}
                                count={draft.items.length}
                            />
                        ))}
                    </ol>
                    <DraftFooter/>
                </>
			)}
		</section>
	);
}

function DraftSkeleton() {
	return (
		<div
			aria-busy="true"
			className="flex animate-pulse flex-col gap-8 rounded-[28px] bg-ink-50 p-8"
		>
			<p role="status" className="sr-only">
				Loading your workout
			</p>
			<div className="h-[76px] rounded-2xl bg-ink-150" />
			{[0, 1, 2].map((index) => (
				<div key={index} className="h-[88px] rounded-2xl bg-ink-150" />
			))}
		</div>
	);
}
