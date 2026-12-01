import { describe, expect, it } from "vitest";
import { getAllExerciseSlugs } from "@/lib/data/exercises";
import { createInitialState, seedWorkout } from "@/lib/workouts/seed";
import { workoutsReducer } from "@/lib/workouts/reducer";
import type { SessionSource } from "@/lib/types/session";
import { parseDose, parseRest } from "./dose";
import { exerciseSlugFor, mappedSlugs } from "./movement-map";
import { backHref, parseSessionParams, playerHref } from "./params";
import { needsClientState, resolveSession } from "./resolve";

describe("parseDose", () => {
	it.each([
		["4 × 5", { sets: 4, reps: 5 }],
		["4 x 5", { sets: 4, reps: 5 }],
		["3 × 8 / side", { sets: 3, reps: 8, perSide: true }],
		["4 × 4–6", { sets: 4, reps: 4, note: "4–6" }],
		["4 x 4-6", { sets: 4, reps: 4, note: "4–6" }],
		["2 × 60 s / side", { sets: 2, seconds: 60, perSide: true }],
		["2 × 45s", { sets: 2, seconds: 45 }],
		["6 × 20 m", { sets: 6, meters: 20 }],
		["3 × 40 m", { sets: 3, meters: 40 }],
		["5 × 4 min @ hard but even", { sets: 5, seconds: 240, note: "@ hard but even" }],
		["10 min", { sets: 1, seconds: 600 }],
		["5 min, easy", { sets: 1, seconds: 300, note: "easy" }],
		["6 × 60 s hard", { sets: 6, seconds: 60, note: "hard" }],
		["5 x 4 · RPE 8", { sets: 5, reps: 4, load: "RPE 8" }],
		["5 x 2 · RPE 8-9", { sets: 5, reps: 2, load: "RPE 8-9" }],
		["15 × 10 · EMOM", { sets: 15, reps: 10, note: "EMOM" }],
		["10 x 10 EMOM", { sets: 10, reps: 10, note: "EMOM" }],
	])("parses %s", (dose, expected) => {
		expect(parseDose(dose, "—")).toEqual({ restSec: 0, ...expected });
	});

	it.each(["Conversational pace, HR zone 2", "Ramp → 3RM · Work to 3RM", "5-10 min"])(
		"falls back to a note for %s",
		(dose) => {
			expect(parseDose(dose, "60 s")).toEqual({ sets: 1, seconds: 0, restSec: 60, note: dose });
		},
	);

	it("carries rest into the dose", () => {
		expect(parseDose("3 × 8", "90 s").restSec).toBe(90);
	});
});

describe("parseRest", () => {
	it.each([
		["2–3 min", 150],
		["2-3 min", 150],
		["2 min", 120],
		["90 s", 90],
		["60 s", 60],
		["60 s walk", 60],
		["45 s", 45],
		["Full", 180],
		["—", 0],
		["whenever", 0],
	])("%s → %d", (rest, sec) => {
		expect(parseRest(rest)).toBe(sec);
	});
});

describe("movement map", () => {
	it("matches case-insensitively", () => {
		expect(exerciseSlugFor("Bulgarian Split Squat")).toBe("bulgarian-split-squat");
		expect(exerciseSlugFor("weighted pull-up")).toBe("pull-up");
		expect(exerciseSlugFor("Farmer’s Carry")).toBe("farmers-carry");
	});

	it("leaves unknown movements name-only", () => {
		expect(exerciseSlugFor("Sled push")).toBeUndefined();
		expect(exerciseSlugFor("Couch stretch")).toBeUndefined();
	});

	it("only points at real exercises", () => {
		for (const slug of mappedSlugs) expect(getAllExerciseSlugs()).toContain(slug);
	});
});

describe("resolveSession", () => {
	it("resolves a program day from the plan", () => {
		const session = resolveSession({ kind: "program", slug: "hybrid-engine", week: 1, day: 0 })!;
		expect(session.title).toBe("Lower strength");
		expect(session.subtitle).toBe("Hybrid Engine · Week 1 · Mon");
		expect(session.estMinutes).toBe(55);
		expect(session.blocks.map((b) => b.label)).toEqual(["A", "B", "C1", "C2", "D"]);
		const [squat] = session.blocks[0].items;
		expect(squat.exerciseSlug).toBe("barbell-back-squat");
		expect(squat.dose).toMatchObject({ sets: 4, reps: 5, load: "RPE 7", restSec: 150 });
		const sled = session.blocks[4].items[0];
		expect(sled.name).toBe("Sled push");
		expect(sled.exerciseSlug).toBeUndefined();
		expect(sled.dose).toMatchObject({ sets: 6, meters: 20, restSec: 90 });
	});

	it("gives every item a unique id", () => {
		const session = resolveSession({ kind: "program", slug: "hybrid-engine", week: 1, day: 0 })!;
		const ids = session.blocks.flatMap((b) => b.items.map((i) => i.id));
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("returns null for a rest day", () => {
		expect(resolveSession({ kind: "program", slug: "hybrid-engine", week: 1, day: 6 })).toBeNull();
	});

	it.each<[string, SessionSource]>([
		["an unknown program", { kind: "program", slug: "nope", week: 1, day: 0 }],
		["a week past the end", { kind: "program", slug: "hybrid-engine", week: 99, day: 0 }],
		["week 0", { kind: "program", slug: "hybrid-engine", week: 0, day: 0 }],
		["day 7", { kind: "program", slug: "hybrid-engine", week: 1, day: 7 }],
		["a program without plan rules", { kind: "program", slug: "foundation-strength", week: 1, day: 0 }],
		["an unknown library session", { kind: "library", slug: "nope" }],
	])("returns null for %s", (_name, source) => {
		expect(resolveSession(source)).toBeNull();
	});

	it("resolves a library session", () => {
		const session = resolveSession({ kind: "library", slug: "single-leg-runners" })!;
		expect(session.estMinutes).toBe(25);
		expect(session.blocks.map((b) => b.label)).toEqual(["A", "B", "C1", "C2"]);
		expect(session.blocks[1].items[0].exerciseSlug).toBeUndefined(); // Single-leg RDL
		expect(session.blocks[3].items[0].exerciseSlug).toBe("dead-bug");
	});

	it("resolves a saved workout from client state", () => {
		const state = createInitialState();
		const session = resolveSession({ kind: "workout", id: seedWorkout.id }, state)!;
		expect(session.title).toBe("Lower body basics");
		expect(session.estMinutes).toBe(31);
		expect(session.blocks.map((b) => b.label)).toEqual(["A", "B", "C", "D"]);
		expect(session.blocks[0].items[0]).toMatchObject({ name: "Goblet Squat", exerciseSlug: "goblet-squat" });
	});

	it("resolves the draft, or null when it's empty", () => {
		const empty = createInitialState();
		expect(resolveSession({ kind: "draft" }, empty)).toBeNull();
		const filled = workoutsReducer(empty, { type: "ADD_EXERCISE", slug: "push-up" });
		expect(resolveSession({ kind: "draft" }, filled)?.blocks).toHaveLength(1);
	});

	it("can't resolve client-only sources without state", () => {
		expect(resolveSession({ kind: "draft" })).toBeNull();
		expect(resolveSession({ kind: "workout", id: seedWorkout.id })).toBeNull();
		expect(resolveSession({ kind: "workout", id: "missing" }, createInitialState())).toBeNull();
		expect(needsClientState({ kind: "draft" })).toBe(true);
		expect(needsClientState({ kind: "library", slug: "x" })).toBe(false);
	});
});

describe("parseSessionParams", () => {
	it.each<[Record<string, string | string[]>, SessionSource]>([
		[{ program: "hybrid-engine", week: "3", day: "2" }, { kind: "program", slug: "hybrid-engine", week: 3, day: 2 }],
		[{ workout: "abc" }, { kind: "workout", id: "abc" }],
		[{ draft: "1" }, { kind: "draft" }],
		[{ session: "kettlebell-emom" }, { kind: "library", slug: "kettlebell-emom" }],
		[{ session: ["a", "b"] }, { kind: "library", slug: "a" }],
	])("parses %o", (params, expected) => {
		expect(parseSessionParams(params)).toEqual(expected);
		expect(parseSessionParams(new URLSearchParams(playerHref(expected).split("?")[1]))).toEqual(expected);
	});

	it.each<Record<string, string>>([
		{},
		{ program: "hybrid-engine" },
		{ program: "hybrid-engine", week: "3" },
		{ program: "hybrid-engine", week: "3.5", day: "0" },
		{ program: "hybrid-engine", week: "-1", day: "0" },
		{ program: "hybrid-engine", week: "abc", day: "0" },
		{ draft: "0" },
		{ session: "   " },
	])("returns null for %o", (params) => {
		expect(parseSessionParams(params)).toBeNull();
	});
});

describe("backHref", () => {
	it("returns to the page each source starts from", () => {
		expect(backHref({ kind: "program", slug: "hybrid-engine", week: 1, day: 0 })).toBe("/programs/hybrid-engine");
		expect(backHref({ kind: "workout", id: "w1" })).toBe("/workouts");
		expect(backHref({ kind: "draft" })).toBe("/workouts");
		expect(backHref({ kind: "library", slug: "kettlebell-emom" })).toBe("/sessions/kettlebell-emom");
	});
});
