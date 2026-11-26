"use client";

import { useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useWorkouts } from "@/hooks/useWorkouts";
import type { Workout } from "@/lib/types/workout";
import { estimateMinutes } from "@/lib/workouts/reducer";

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });

// Stable identity, so React only calls it when the button mounts.
const focusOnMount = (element: HTMLElement | null) => element?.focus();

export function SavedWorkoutCard({ workout }: { workout: Workout }) {
	const { dispatch } = useWorkouts();
	const [confirming, setConfirming] = useState(false);
	// Set on Cancel, so the Delete button takes focus back when it remounts.
	const returnFocus = useRef(false);

	const count = workout.items.length;
	const lastDone = workout.lastDoneAt ? dateFormat.format(new Date(workout.lastDoneAt)) : "—";

	function onEdit() {
		dispatch({ type: "EDIT_SAVED", id: workout.id });
		document.getElementById("workout-name")?.focus();
	}

	function onDelete() {
		dispatch({ type: "DELETE_SAVED", id: workout.id });
		// This card is about to disappear, so move focus to the list heading.
		document.getElementById("saved-title")?.focus();
	}

	return (
		<li className="flex flex-col gap-4 rounded-[20px] border border-ink-150 p-6">
			<div className="flex flex-col gap-2">
				<h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.02em]">{workout.name}</h3>
				<p className="font-mono text-xs uppercase tracking-[0.08em] text-ink-500">
					{count} {count === 1 ? "exercise" : "exercises"} · ≈ {estimateMinutes(workout)} min · Last done {lastDone}
				</p>
			</div>

			{confirming ? (
				<div className="flex flex-wrap items-center gap-3">
					<p className="text-[15px] font-semibold">Delete “{workout.name}”?</p>
					<Button size="sm" onClick={onDelete}>Delete</Button>
					<Button
						ref={focusOnMount}
						intent="ghost"
						size="sm"
						onClick={() => {
							returnFocus.current = true;
							setConfirming(false);
						}}
					>
						Cancel
					</Button>
				</div>
			) : (
				<div className="flex flex-wrap gap-3">
					<ButtonLink href={`/workout?workout=${workout.id}`} size="sm">Start</ButtonLink>
					<Button intent="secondary" size="sm" onClick={onEdit}>Edit</Button>
					<Button
						ref={(button) => {
							if (button && returnFocus.current) {
								button.focus();
								returnFocus.current = false;
							}
						}}
						intent="ghost"
						size="sm"
						onClick={() => setConfirming(true)}
					>
						Delete
					</Button>
				</div>
			)}
		</li>
	);
}
