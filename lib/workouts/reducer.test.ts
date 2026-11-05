import { describe, expect, it } from "vitest";
import { getExercise } from "@/lib/data/exercises";
import type { Workout, WorkoutsState } from "@/lib/types/workout";
import {
	type WorkoutsAction,
	DRAFT_ID,
	addExerciseToDraft,
	createEmptyDraft,
	createWorkoutItem,
	estimateMinutes,
	workoutsReducer,
} from "./reducer";
import { createInitialState, seedWorkout } from "./seed";

const NOW = "2026-11-04T10:00:00.000Z";

const run = (state: WorkoutsState, ...actions: WorkoutsAction[]) =>
	actions.reduce(workoutsReducer, state);

const add = (slug: string): WorkoutsAction => ({ type: "ADD_EXERCISE", slug });
const save: WorkoutsAction = { type: "SAVE_DRAFT", newId: "new-id", now: NOW };

const draftSlugs = (state: WorkoutsState) =>
	state.draft.items.map((item) => item.exerciseSlug);

const threeItems = () =>
	run(createInitialState(), add("push-up"), add("pull-up"), add("dead-bug"));

describe("createWorkoutItem", () => {
	it("copies the default dose instead of sharing it", () => {
		const exercise = getExercise("push-up")!;
		const item = createWorkoutItem(exercise);
		expect(item.dose).toEqual(exercise.defaultDose);
		expect(item.dose).not.toBe(exercise.defaultDose);
	});
});

describe("adding exercises", () => {
	it("adds an exercise to the draft", () => {
		expect(draftSlugs(run(createInitialState(), add("push-up")))).toEqual([
			"push-up",
		]);
	});

	it("doesn't add the same exercise twice, and reports it", () => {
		const first = addExerciseToDraft(createInitialState(), "push-up");
		expect(first.added).toBe(true);
		const second = addExerciseToDraft(first.state, "push-up");
		expect(second.added).toBe(false);
		expect(second.state).toBe(first.state);
	});

	it("ignores an unknown slug", () => {
		const state = createInitialState();
		expect(addExerciseToDraft(state, "nope")).toEqual({ state, added: false });
	});
});

describe("editing the draft", () => {
	it("removes an item", () => {
		const state = run(threeItems(), { type: "REMOVE_ITEM", id: "pull-up" });
		expect(draftSlugs(state)).toEqual(["push-up", "dead-bug"]);
	});

	it("moves items up and down", () => {
		expect(
			draftSlugs(
				run(threeItems(), {
					type: "MOVE_ITEM",
					id: "dead-bug",
					direction: "up",
				}),
			),
		).toEqual(["push-up", "dead-bug", "pull-up"]);
		expect(
			draftSlugs(
				run(threeItems(), {
					type: "MOVE_ITEM",
					id: "push-up",
					direction: "down",
				}),
			),
		).toEqual(["pull-up", "push-up", "dead-bug"]);
	});

	it("does nothing when moving past either end", () => {
		const start = threeItems();
		const order = draftSlugs(start);
		expect(
			draftSlugs(
				run(start, { type: "MOVE_ITEM", id: "push-up", direction: "up" }),
			),
		).toEqual(order);
		expect(
			draftSlugs(
				run(start, { type: "MOVE_ITEM", id: "dead-bug", direction: "down" }),
			),
		).toEqual(order);
	});

	it("merges a dose update and leaves other items and the dataset alone", () => {
		const state = run(threeItems(), {
			type: "UPDATE_DOSE",
			id: "push-up",
			dose: { sets: 5 },
		});
		expect(state.draft.items[0].dose).toEqual({
			sets: 5,
			reps: 12,
			restSec: 60,
		});
		expect(state.draft.items[1].dose).toEqual(
			getExercise("pull-up")!.defaultDose,
		);
		expect(getExercise("push-up")!.defaultDose.sets).toBe(3);
	});

	it("renames and clears the draft", () => {
		const renamed = run(threeItems(), { type: "RENAME_DRAFT", name: "Legs" });
		expect(renamed.draft.name).toBe("Legs");
		expect(run(renamed, { type: "CLEAR_DRAFT" }).draft).toEqual(
			createEmptyDraft(),
		);
	});
});

describe("saving", () => {
	it("needs at least one item", () => {
		const state = createInitialState();
		expect(run(state, save)).toBe(state);
	});

	it("creates a saved workout and clears the draft", () => {
		const state = run(
			createInitialState(),
			add("push-up"),
			{ type: "RENAME_DRAFT", name: "Push day" },
			save,
		);
		expect(state.draft).toEqual(createEmptyDraft());
		expect(state.saved).toHaveLength(2);
		expect(state.saved[1]).toMatchObject({
			id: "new-id",
			name: "Push day",
			createdAt: NOW,
			updatedAt: NOW,
		});
	});

	it("falls back to the default name when the name is blank", () => {
		const state = run(
			createInitialState(),
			add("push-up"),
			{ type: "RENAME_DRAFT", name: "   " },
			save,
		);
		expect(state.saved[1].name).toBe("Untitled workout");
	});
});

describe("editing saved workouts", () => {
	const editSeed: WorkoutsAction = { type: "EDIT_SAVED", id: seedWorkout.id };

	it("loads a copy into the draft, keeping its id", () => {
		const state = run(createInitialState(), editSeed);
		expect(state.draft.id).toBe(seedWorkout.id);
		expect(state.draft.items).toEqual(seedWorkout.items);
		expect(state.draft.items[0].dose).not.toBe(state.saved[0].items[0].dose);
	});

	it("updates the same workout on save instead of adding another", () => {
		const state = run(
			createInitialState(),
			editSeed,
			{ type: "UPDATE_DOSE", id: "goblet-squat", dose: { sets: 5 } },
			save,
		);
		expect(state.saved).toHaveLength(1);
		expect(state.saved[0].id).toBe(seedWorkout.id);
		expect(state.saved[0].items[0].dose.sets).toBe(5);
		expect(state.saved[0].createdAt).toBe(seedWorkout.createdAt);
		expect(state.saved[0].updatedAt).toBe(NOW);
		expect(state.draft.id).toBe(DRAFT_ID);
	});

	it("doesn't touch the saved workout until the draft is saved", () => {
		const state = run(createInitialState(), editSeed, {
			type: "UPDATE_DOSE",
			id: "goblet-squat",
			dose: { sets: 5 },
		});
		expect(state.saved[0].items[0].dose.sets).toBe(3);
	});

	it("ignores an unknown id", () => {
		const state = createInitialState();
		expect(run(state, { type: "EDIT_SAVED", id: "nope" })).toBe(state);
	});

	it("deletes a saved workout", () => {
		const state = run(createInitialState(), {
			type: "DELETE_SAVED",
			id: seedWorkout.id,
		});
		expect(state.saved).toEqual([]);
	});

	it("saves as new if the workout was deleted while being edited", () => {
		const state = run(
			createInitialState(),
			editSeed,
			{ type: "DELETE_SAVED", id: seedWorkout.id },
			save,
		);
		expect(state.saved.map((workout) => workout.id)).toEqual([seedWorkout.id]);
	});

	it("marks a workout as done", () => {
		const state = run(createInitialState(), {
			type: "MARK_DONE",
			id: seedWorkout.id,
			isoDate: NOW,
		});
		expect(state.saved[0].lastDoneAt).toBe(NOW);
	});
});

describe("HYDRATE", () => {
	it("replaces the whole state", () => {
		const next = threeItems();
		expect(run(createInitialState(), { type: "HYDRATE", state: next })).toBe(
			next,
		);
	});
});

describe("estimateMinutes", () => {
	const workoutWith = (...doses: Workout["items"][number]["dose"][]): Workout => ({
		...createEmptyDraft(),
		items: doses.map((dose, index) => ({
			id: String(index),
			exerciseSlug: String(index),
			dose,
		})),
	});

	it("is just the warm-up for an empty workout", () => {
		expect(estimateMinutes(createEmptyDraft())).toBe(5);
	});

	it("estimates reps at 4 seconds each", () => {
		// 3 × (40 + 90) = 390 s, + 300 s warm-up = 11.5 min
		expect(estimateMinutes(workoutWith({ sets: 3, reps: 10, restSec: 90 }))).toBe(
			12,
		);
	});

	it("uses seconds directly", () => {
		// 4 × (45 + 15) = 240 s, + 300 s = 9 min exactly
		expect(
			estimateMinutes(workoutWith({ sets: 4, seconds: 45, restSec: 15 })),
		).toBe(9);
	});

	it("converts meters at 1.2 m/s", () => {
		// 4 × (33.3 + 60) = 373.3 s, + 300 s = 11.2 min
		expect(
			estimateMinutes(workoutWith({ sets: 4, meters: 40, restSec: 60 })),
		).toBe(12);
	});

	it("doubles work but not rest when perSide", () => {
		// 15 reps × 4 s × 2 sides = 120 s; 2 × (120 + 30) = 300 s, + 300 s = 10 min
		expect(
			estimateMinutes(
				workoutWith({ sets: 2, reps: 15, perSide: true, restSec: 30 }),
			),
		).toBe(10);
	});

	it("estimates the seed workout at 31 minutes", () => {
		// 390 + 456 + 372 + 327 = 1545 s, + 300 s = 30.75 min
		expect(estimateMinutes(seedWorkout)).toBe(31);
	});
});
