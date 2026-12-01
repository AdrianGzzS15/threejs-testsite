import type { Workout, WorkoutsState } from "@/lib/types/workout";
import { clearState, loadState, saveState } from "@/lib/storage/persisted";
import { createInitialState } from "./seed";

export const STORAGE_KEY = "kinetic.workouts";
export const STORAGE_VERSION = 1;
const LEGACY_KEY = "kinetic.workouts.v1";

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

export function isWorkoutsState(value: unknown): value is WorkoutsState {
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
	const fallback = () => migrateLegacy() ?? createInitialState();
	return loadState(STORAGE_KEY, STORAGE_VERSION, fallback, isWorkoutsState);
}

export function saveWorkouts(state: WorkoutsState): void {
	saveState(STORAGE_KEY, STORAGE_VERSION, state);
}

/** Before the versioned envelope, state was stored raw under the old key. Read it once, then drop it. */
function migrateLegacy(): WorkoutsState | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(LEGACY_KEY);
		if (raw === null) return null;
		const parsed: unknown = JSON.parse(raw);
		clearState(LEGACY_KEY);
		if (!isWorkoutsState(parsed)) return null;
		saveWorkouts(parsed);
		return parsed;
	} catch {
		return null;
	}
}
