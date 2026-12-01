import { getExercise } from "@/lib/data/exercises";
import type { Dose, Exercise } from "@/lib/types/exercise";
import type { Workout, WorkoutItem, WorkoutsState } from "@/lib/types/workout";

/** Id of a draft that hasn't been saved yet. Saving swaps it for a real one. */
export const DRAFT_ID = "draft";
const DRAFT_NAME = "Untitled workout";
const WARM_UP_SECONDS = 5 * 60;
const SECONDS_PER_REP = 4;
const METERS_PER_SECOND = 1.2;

/**
 * Ids and timestamps travel in the action because a reducer has to stay pure:
 * React may call it twice, and both calls must return the same result.
 */
export type WorkoutsAction =
	| { type: "ADD_EXERCISE"; slug: string }
	| { type: "REMOVE_ITEM"; id: string }
	| { type: "MOVE_ITEM"; id: string; direction: "up" | "down" }
	| { type: "UPDATE_DOSE"; id: string; dose: Partial<Dose> }
	| { type: "RENAME_DRAFT"; name: string }
	| { type: "CLEAR_DRAFT" }
	| { type: "SAVE_DRAFT"; newId: string; now: string }
	| { type: "EDIT_SAVED"; id: string }
	| { type: "DELETE_SAVED"; id: string }
	| { type: "MARK_DONE"; id: string; isoDate: string }
	| { type: "HYDRATE"; state: WorkoutsState };

export function createEmptyDraft(): Workout {
	return {
		id: DRAFT_ID,
		name: DRAFT_NAME,
		items: [],
		createdAt: "",
		updatedAt: "",
	};
}

/**
 * The dose is copied so editing it can't change the dataset. A draft holds one
 * of each exercise, so the slug is a stable id for list keys and reordering.
 */
export function createWorkoutItem(exercise: Exercise): WorkoutItem {
	return {
		id: exercise.slug,
		exerciseSlug: exercise.slug,
		dose: { ...exercise.defaultDose },
	};
}

/** The reducer can only return state, so this also reports whether it added. */
export function addExerciseToDraft(
	state: WorkoutsState,
	slug: string,
): { state: WorkoutsState; added: boolean } {
	const exercise = getExercise(slug);
	const present = state.draft.items.some((item) => item.exerciseSlug === slug);
	if (!exercise || present) return { state, added: false };
	return {
		added: true,
		state: withItems(state, [...state.draft.items, createWorkoutItem(exercise)]),
	};
}

function withItems(state: WorkoutsState, items: WorkoutItem[]): WorkoutsState {
	return { ...state, draft: { ...state.draft, items } };
}

function moveItem(
	items: WorkoutItem[],
	id: string,
	direction: "up" | "down",
): WorkoutItem[] {
	const from = items.findIndex((item) => item.id === id);
	const to = from + (direction === "up" ? -1 : 1);
	if (from === -1 || to < 0 || to >= items.length) return items;
	const next = [...items];
	[next[from], next[to]] = [next[to], next[from]];
	return next;
}

function saveDraft(
	state: WorkoutsState,
	newId: string,
	now: string,
): WorkoutsState {
	const { draft, saved } = state;
	if (draft.items.length === 0) return state;

	const isNew = draft.id === DRAFT_ID;
	const workout: Workout = {
		...draft,
		id: isNew ? newId : draft.id,
		name: draft.name.trim() || DRAFT_NAME,
		createdAt: isNew ? now : draft.createdAt,
		updatedAt: now,
	};
	// Not found means it was deleted while being edited, so save it as new.
	const exists = saved.some((item) => item.id === workout.id);
	return {
		...state,
		draft: createEmptyDraft(),
		saved: exists
			? saved.map((item) => (item.id === workout.id ? workout : item))
			: [...saved, workout],
	};
}

function copyWorkout(workout: Workout): Workout {
	return {
		...workout,
		items: workout.items.map((item) => ({ ...item, dose: { ...item.dose } })),
	};
}

export function workoutsReducer(
	state: WorkoutsState,
	action: WorkoutsAction,
): WorkoutsState {
	const { draft, saved } = state;
	switch (action.type) {
		case "ADD_EXERCISE":
			return addExerciseToDraft(state, action.slug).state;
		case "REMOVE_ITEM":
			return withItems(
				state,
				draft.items.filter((item) => item.id !== action.id),
			);
		case "MOVE_ITEM":
			return withItems(
				state,
				moveItem(draft.items, action.id, action.direction),
			);
		case "UPDATE_DOSE":
			return withItems(
				state,
				draft.items.map((item) =>
					item.id === action.id
						? { ...item, dose: { ...item.dose, ...action.dose } }
						: item,
				),
			);
		case "RENAME_DRAFT":
			return { ...state, draft: { ...draft, name: action.name } };
		case "CLEAR_DRAFT":
			return { ...state, draft: createEmptyDraft() };
		case "SAVE_DRAFT":
			return saveDraft(state, action.newId, action.now);
		case "EDIT_SAVED": {
			const workout = saved.find((item) => item.id === action.id);
			return workout ? { ...state, draft: copyWorkout(workout) } : state;
		}
		case "DELETE_SAVED":
			return {
				...state,
				saved: saved.filter((item) => item.id !== action.id),
			};
		case "MARK_DONE":
			return {
				...state,
				saved: saved.map((item) =>
					item.id === action.id
						? { ...item, lastDoneAt: action.isoDate }
						: item,
				),
			};
		case "HYDRATE":
			return action.state;
	}
}

function workSeconds(dose: Dose): number {
	let work = 0;
	if (dose.reps !== undefined) work = dose.reps * SECONDS_PER_REP;
	else if (dose.seconds !== undefined) work = dose.seconds;
	else if (dose.meters !== undefined) work = dose.meters / METERS_PER_SECOND;
	return dose.perSide ? work * 2 : work;
}

/** Sets × (work + rest) per item, plus warm-up, rounded up to a whole minute. */
export function estimateMinutes(workout: Workout): number {
	return estimateDoseMinutes(workout.items.map((item) => item.dose));
}

/** Same formula for any list of doses; the session resolver reuses it. */
export function estimateDoseMinutes(doses: Dose[]): number {
	const seconds = doses.reduce(
		(total, dose) => total + dose.sets * (workSeconds(dose) + dose.restSec),
		WARM_UP_SECONDS,
	);
	return Math.ceil(seconds / 60);
}
