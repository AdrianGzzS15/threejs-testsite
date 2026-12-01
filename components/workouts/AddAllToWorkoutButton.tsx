"use client";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { useWorkouts } from "@/hooks/useWorkouts";

/** Adds every library exercise in a session to the draft; name-only movements are skipped. */
export function AddAllToWorkoutButton({ slugs, tone = "dark" }: { slugs: string[]; tone?: "light" | "dark" }) {
	const { ready, addExercise } = useWorkouts();
	const showToast = useToast();
	// Slugs are distinct, so each `addExercise` result is accurate even though they share one render's state.
	const unique = [...new Set(slugs)];

	function onAdd() {
		const added = unique.filter((slug) => addExercise(slug)).length;
		showToast(
			added > 0
				? { message: `${added} exercise${added === 1 ? "" : "s"} added to your workout`, action: { label: "View", href: "/workouts" } }
				: { message: "Already in your workout" },
		);
	}

	if (unique.length === 0) return null;
	return (
		<Button intent="secondary" tone={tone} size="lg" leadingIcon="plus" onClick={onAdd} disabled={!ready}>
			Add all to workout
		</Button>
	);
}
