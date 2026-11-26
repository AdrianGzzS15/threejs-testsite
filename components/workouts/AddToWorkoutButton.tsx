"use client";

import { useRef } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { useWorkouts } from "@/hooks/useWorkouts";
import type { Exercise } from "@/lib/types/exercise";

interface AddToWorkoutButtonProps {
	exercise: Exercise;
	/** The surface the button sits on. */
	tone?: "light" | "dark";
}

export function AddToWorkoutButton({
	exercise,
	tone = "dark",
}: AddToWorkoutButtonProps) {
	const { workouts, ready, addExercise } = useWorkouts();
	const showToast = useToast();
	const justAdded = useRef(false);

	const inDraft = workouts.draft.items.some(
		(item) => item.exerciseSlug === exercise.slug,
	);

	function onAdd() {
		const added = addExercise(exercise.slug);
		justAdded.current = added;
		showToast(
			added
				? {
						message: `${exercise.name} added to your workout`,
						action: { label: "View", href: "/workouts" },
					}
				: { message: "Already in your workout" },
		);
	}

	if (inDraft) {
		return (
			<ButtonLink
				ref={(link) => {
					if (link && justAdded.current) {
						link.focus();
						justAdded.current = false;
					}
				}}
				href="/workouts"
				className="fade-in"
				intent="secondary"
				tone={tone}
				size="sm"
			>
				Added
				<svg
					aria-hidden="true"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth={2}
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-4"
				>
					<path
						d="M5 12.5l4.5 4.5L19 7.5"
						pathLength={24}
						className="check-draw"
					/>
				</svg>
				· View workout
			</ButtonLink>
		);
	}

	return (
		<Button onClick={onAdd} disabled={!ready} tone={tone} size="sm">
			Add to workout
		</Button>
	);
}
