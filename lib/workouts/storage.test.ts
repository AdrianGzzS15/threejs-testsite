import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubStorage, stubThrowingStorage } from "@/lib/storage/test-utils";
import { workoutsReducer } from "./reducer";
import { createInitialState, seedWorkout } from "./seed";
import { STORAGE_KEY, STORAGE_VERSION, loadWorkouts, saveWorkouts } from "./storage";

const LEGACY_KEY = "kinetic.workouts.v1";
const wrap = (data: unknown) => JSON.stringify({ version: STORAGE_VERSION, data });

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

	it("round-trips saved state in a versioned envelope", () => {
		const store = stubStorage();
		const state = workoutsReducer(createInitialState(), {
			type: "ADD_EXERCISE",
			slug: "push-up",
		});
		saveWorkouts(state);
		expect(JSON.parse(store.get(STORAGE_KEY)!).version).toBe(STORAGE_VERSION);
		expect(loadWorkouts()).toEqual(state);
	});

	it.each([
		["broken JSON", "{nope"],
		["null data", wrap(null)],
		["a wrong envelope version", JSON.stringify({ version: 99, data: createInitialState() })],
		["a wrong state version", wrap({ ...createInitialState(), version: 2 })],
		["a missing draft", wrap({ version: 1, saved: [] })],
		["a malformed item", wrap({ ...createInitialState(), saved: [{ ...seedWorkout, items: [{ id: "x" }] }] })],
	])("falls back to the seed for %s", (_name, stored) => {
		stubStorage({ [STORAGE_KEY]: stored });
		expect(loadWorkouts()).toEqual(createInitialState());
	});

	it("migrates state from the pre-envelope key once", () => {
		const legacy = workoutsReducer(createInitialState(), { type: "ADD_EXERCISE", slug: "push-up" });
		const store = stubStorage({ [LEGACY_KEY]: JSON.stringify(legacy) });
		expect(loadWorkouts()).toEqual(legacy);
		expect(store.has(LEGACY_KEY)).toBe(false);
		expect(JSON.parse(store.get(STORAGE_KEY)!).data).toEqual(legacy);
	});

	it("drops an invalid legacy value and uses the seed", () => {
		const store = stubStorage({ [LEGACY_KEY]: "{nope" });
		expect(loadWorkouts()).toEqual(createInitialState());
		expect(store.has(LEGACY_KEY)).toBe(true); // unparseable: left alone, harmless
	});

	it("survives storage that throws", () => {
		stubThrowingStorage();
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
