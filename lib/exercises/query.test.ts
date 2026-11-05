import { describe, expect, it } from "vitest";
import { exercises } from "@/lib/data/exercises";
import type { Exercise } from "@/lib/types/exercise";
import {
	type ExerciseQuery,
	defaultExerciseQuery,
	exercisesHref,
	filterExercises,
	parseExerciseParams,
	sortExercises,
	toSearchParams,
} from "./query";

const slugs = (list: Exercise[]) => list.map((exercise) => exercise.slug);
const filter = (query: Partial<ExerciseQuery>) =>
	slugs(filterExercises(exercises, { ...defaultExerciseQuery, ...query }));

describe("filterExercises", () => {
	it("returns everything for the default query", () => {
		expect(filter({})).toHaveLength(14);
	});

	it("filters by category", () => {
		expect(filter({ category: "mobility" })).toEqual([
			"hip-90-90-switch",
			"thoracic-open-book",
		]);
	});

	it("filters by muscle group", () => {
		expect(filter({ muscle: "back" })).toEqual([
			"pull-up",
			"thoracic-open-book",
		]);
	});

	it("filters by level", () => {
		expect(filter({ level: "advanced" })).toEqual(["box-jump"]);
	});

	it("treats equipment as multi-select", () => {
		expect(filter({ equipment: ["kettlebell"] })).toEqual(["kettlebell-swing"]);
		expect(filter({ equipment: ["kettlebell", "box", "cable"] })).toEqual([
			"kettlebell-swing",
			"box-jump",
			"pallof-press",
		]);
	});

	it.each([
		["name", "BOX JUMP", ["box-jump"]],
		["muscles", "obliques", ["pallof-press"]],
		["equipment label", "band", ["pallof-press"]],
		["equipment label", "KettleBell", ["kettlebell-swing"]],
	])("matches q against %s, ignoring case (%s)", (_field, q, expected) => {
		expect(filter({ q })).toEqual(expected);
	});

	it("combines filters with AND", () => {
		expect(
			filter({
				q: "squat",
				category: "strength",
				muscle: "quads",
				equipment: ["dumbbell"],
				level: "beginner",
			}),
		).toEqual(["goblet-squat"]);
	});

	it("returns an empty list when nothing matches", () => {
		expect(filter({ category: "recovery" })).toEqual([]);
		expect(filter({ q: "zzz" })).toEqual([]);
	});
});

describe("sortExercises", () => {
	it("sorts A–Z", () => {
		expect(slugs(sortExercises(exercises, "az"))).toEqual([
			"barbell-back-squat",
			"box-jump",
			"bulgarian-split-squat",
			"dead-bug",
			"farmers-carry",
			"goblet-squat",
			"hip-90-90-switch",
			"kettlebell-swing",
			"landmine-press",
			"pallof-press",
			"pull-up",
			"push-up",
			"romanian-deadlift",
			"thoracic-open-book",
		]);
	});

	it("sorts by difficulty, then A–Z", () => {
		expect(slugs(sortExercises(exercises, "difficulty"))).toEqual([
			"dead-bug",
			"farmers-carry",
			"goblet-squat",
			"hip-90-90-switch",
			"kettlebell-swing",
			"pallof-press",
			"push-up",
			"thoracic-open-book",
			"barbell-back-squat",
			"bulgarian-split-squat",
			"landmine-press",
			"pull-up",
			"romanian-deadlift",
			"box-jump",
		]);
	});

	it("sorts by most used, then A–Z", () => {
		expect(slugs(sortExercises(exercises, "most-used"))).toEqual([
			"barbell-back-squat",
			"thoracic-open-book",
			"box-jump",
			"bulgarian-split-squat",
			"dead-bug",
			"farmers-carry",
			"goblet-squat",
			"hip-90-90-switch",
			"kettlebell-swing",
			"pull-up",
			"push-up",
			"romanian-deadlift",
			"landmine-press",
			"pallof-press",
		]);
	});

	it("never mutates the input", () => {
		const before = slugs(exercises);
		sortExercises(exercises, "az");
		expect(slugs(exercises)).toEqual(before);
	});
});

describe("parseExerciseParams", () => {
	it("returns the defaults for an empty URL", () => {
		expect(parseExerciseParams({})).toEqual(defaultExerciseQuery);
	});

	it("reads every valid param", () => {
		expect(
			parseExerciseParams({
				q: "  squat ",
				category: "strength",
				muscle: "glutes",
				equipment: "barbell,box",
				level: "beginner",
				sort: "most-used",
				page: "2",
				exercise: "romanian-deadlift",
			}),
		).toEqual({
			q: "squat",
			category: "strength",
			muscle: "glutes",
			equipment: ["barbell", "box"],
			level: "beginner",
			sort: "most-used",
			page: 2,
			exercise: "romanian-deadlift",
		});
	});

	it("falls back to defaults for invalid values", () => {
		expect(
			parseExerciseParams({
				q: ["a", "b"],
				category: "banana",
				muscle: "all-of-them",
				equipment: "banana",
				level: ["beginner", "advanced"],
				sort: "random",
				page: "-1",
				exercise: "not-a-real-exercise",
			}),
		).toEqual(defaultExerciseQuery);
	});

	it.each(["0", "1.5", "two", ""])("treats page=%j as page 1", (page) => {
		expect(parseExerciseParams({ page }).page).toBe(1);
	});

	it("keeps valid equipment and drops the rest", () => {
		expect(parseExerciseParams({ equipment: "box,banana" }).equipment).toEqual([
			"box",
		]);
	});

	it("reads equipment from a no-JS form, in taxonomy order", () => {
		expect(
			parseExerciseParams({ equipment: ["box", "barbell"] }).equipment,
		).toEqual(["barbell", "box"]);
	});
});

describe("toSearchParams", () => {
	it("drops every default", () => {
		expect(toSearchParams(defaultExerciseQuery).toString()).toBe("");
		expect(exercisesHref(defaultExerciseQuery)).toBe("/exercises");
	});

	it("builds a clean href that parses back to the same query", () => {
		const query: ExerciseQuery = {
			q: "squat",
			category: "strength",
			muscle: "glutes",
			equipment: ["barbell", "box"],
			level: "beginner",
			sort: "difficulty",
			page: 2,
			exercise: "romanian-deadlift",
		};
		const href = exercisesHref(query);
		expect(href).toContain("equipment=barbell,box");
		const params = new URLSearchParams(href.split("?")[1]);
		expect(parseExerciseParams(Object.fromEntries(params))).toEqual(query);
	});

	it("builds the demo URL", () => {
		expect(
			exercisesHref({
				...defaultExerciseQuery,
				muscle: "glutes",
				exercise: "romanian-deadlift",
			}),
		).toBe("/exercises?muscle=glutes&exercise=romanian-deadlift");
	});
});
