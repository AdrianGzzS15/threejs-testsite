import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { workoutsReducer } from "./reducer";
import { createInitialState, seedWorkout } from "./seed";
import { STORAGE_KEY, loadWorkouts, saveWorkouts } from "./storage";

function stubStorage(initial?: string) {
	const store = new Map<string, string>();
	if (initial !== undefined) store.set(STORAGE_KEY, initial);
	vi.stubGlobal("localStorage", {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => store.set(key, value),
	});
	return store;
}

describe("workout storage", () => {
	beforeEach(() => {
		stubStorage();
	});
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("starts from the seed when nothing is stored", () => {
		const state = loadWorkouts();
		expect(state).toEqual(createInitialState());
		expect(state.saved[0].id).toBe(seedWorkout.id);
		expect(state.draft.items).toEqual([]);
	});

	it("round-trips saved state under the versioned key", () => {
		const store = stubStorage();
		const state = workoutsReducer(createInitialState(), {
			type: "ADD_EXERCISE",
			slug: "push-up",
		});
		saveWorkouts(state);
		expect(store.has("kinetic.workouts.v1")).toBe(true);
		expect(loadWorkouts()).toEqual(state);
	});

	it.each([
		["broken JSON", "{nope"],
		["null", "null"],
		["a wrong version", JSON.stringify({ ...createInitialState(), version: 2 })],
		["a missing draft", JSON.stringify({ version: 1, saved: [] })],
		[
			"a malformed item",
			JSON.stringify({
				...createInitialState(),
				saved: [{ ...seedWorkout, items: [{ id: "x" }] }],
			}),
		],
	])("falls back to the seed for %s", (_name, stored) => {
		stubStorage(stored);
		expect(loadWorkouts()).toEqual(createInitialState());
	});

	it("survives storage that throws", () => {
		vi.stubGlobal("localStorage", {
			getItem: () => {
				throw new Error("blocked");
			},
			setItem: () => {
				throw new Error("full");
			},
		});
		expect(loadWorkouts()).toEqual(createInitialState());
		expect(() => saveWorkouts(createInitialState())).not.toThrow();
	});

	it("gives each load its own copy of the seed", () => {
		const first = loadWorkouts();
		first.saved[0].items[0].dose.sets = 99;
		expect(loadWorkouts().saved[0].items[0].dose.sets).toBe(3);
		expect(seedWorkout.items[0].dose.sets).toBe(3);
	});
});
