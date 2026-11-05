import type { Workout, WorkoutsState } from "@/lib/types/workout";
import { createInitialState } from "./seed";

export const STORAGE_KEY = "kinetic.workouts.v1";

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function isWorkout(value: unknown): value is Workout {
	return (
		isRecord(value) &&
		typeof value.id === "string" &&
		typeof value.name === "string" &&
		Array.isArray(value.items) &&
		value.items.every(
			(item) =>
				isRecord(item) &&
				typeof item.id === "string" &&
				typeof item.exerciseSlug === "string" &&
				isRecord(item.dose) &&
				typeof item.dose.sets === "number" &&
				typeof item.dose.restSec === "number",
		)
	);
}

function isWorkoutsState(value: unknown): value is WorkoutsState {
	return (
		isRecord(value) &&
		value.version === 1 &&
		isWorkout(value.draft) &&
		Array.isArray(value.saved) &&
		value.saved.every(isWorkout)
	);
}

/** Any problem (no storage, bad JSON, old schema) falls back to the seed. */
export function loadWorkouts(): WorkoutsState {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		const parsed: unknown = raw === null ? null : JSON.parse(raw);
		return isWorkoutsState(parsed) ? parsed : createInitialState();
	} catch {
		return createInitialState();
	}
}

/** Storage can be blocked or full. The session still works, it just won't persist. */
export function saveWorkouts(state: WorkoutsState): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// Nothing useful to do; state stays in memory.
	}
}
