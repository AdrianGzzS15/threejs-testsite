import { describe, expect, it } from "vitest";
import { bodyMap } from "./body-map";
import {
	exercises,
	getAllExerciseSlugs,
	getExercise,
	getExerciseByName,
} from "./exercises";
import { programs } from "./programs";
import {
	categories,
	equipmentOptions,
	labelOf,
	levels,
	muscleGroups,
	muscleLabel,
} from "./taxonomy";

describe("exercise dataset", () => {
	it("has 14 exercises with unique slugs", () => {
		expect(new Set(getAllExerciseSlugs()).size).toBe(14);
	});

	it.each(exercises.map((e) => [e.slug, e] as const))(
		"%s is complete and points at real taxonomy and programs",
		(_slug, exercise) => {
			expect(exercise.steps).toHaveLength(4);
			expect(exercise.image.alt).toBe(`Demo still: ${exercise.name}`);
			expect(categories.map((c) => c.id)).toContain(exercise.category);
			expect(muscleGroups.map((m) => m.id)).toContain(exercise.muscleGroup);
			expect(equipmentOptions.map((e) => e.id)).toContain(exercise.equipment);
			expect(levels.map((l) => l.id)).toContain(exercise.level);
			expect(exercise.usedIn.length).toBeGreaterThan(0);
			for (const slug of exercise.usedIn) {
				expect(programs.map((p) => p.slug)).toContain(slug);
			}
		},
	);

	it("gives every dose exactly one kind of work", () => {
		for (const { defaultDose: dose } of exercises) {
			const kinds = [dose.reps, dose.seconds, dose.meters].filter(
				(value) => value !== undefined,
			);
			expect(kinds).toHaveLength(1);
		}
	});

	it("looks exercises up by slug and by name", () => {
		expect(getExercise("pull-up")?.name).toBe("Pull-Up");
		expect(getExercise("nope")).toBeUndefined();
		expect(getExerciseByName("Goblet Squat")?.slug).toBe("goblet-squat");
		expect(getExerciseByName("Pause squat")).toBeUndefined();
	});
});

describe("taxonomy labels", () => {
	it("resolves ids to labels", () => {
		expect(labelOf(categories, "running-drills")).toBe("Running drills");
		expect(muscleLabel("all")).toBe("All muscles");
		expect(muscleLabel("glutes")).toBe("Glutes & hamstrings");
	});
});

describe("body map geometry", () => {
	it("draws each muscle group once, on the view the taxonomy names", () => {
		for (const group of muscleGroups) {
			const matches = (["front", "back"] as const).flatMap((view) =>
				bodyMap[view].regions
					.filter((region) => region.id === group.id)
					.map(() => view),
			);
			expect(matches).toEqual([group.view]);
		}
	});
});
