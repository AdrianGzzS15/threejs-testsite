import { getExercise } from "@/lib/data/exercises";
import {
	type CategoryFilter,
	type LevelFilter,
	type MuscleFilter,
	allMuscles,
	categories,
	equipmentOptions,
	exerciseSortOptions,
	labelOf,
	levels,
	muscleGroups,
} from "@/lib/data/taxonomy";
import type {
	EquipmentId,
	Exercise,
	ExerciseSort,
	Level,
} from "@/lib/types/exercise";

type ParamValue = string | string[] | undefined;
export type RawSearchParams = Record<string, ParamValue>;

export interface ExerciseQuery {
	q: string;
	category: CategoryFilter;
	muscle: MuscleFilter;
	/** Empty means "all equipment". */
	equipment: EquipmentId[];
	level: LevelFilter;
	sort: ExerciseSort;
	page: number;
	/** Selected card; undefined means "first result". */
	exercise?: string;
}

export const defaultExerciseQuery: ExerciseQuery = {
	q: "",
	category: "all",
	muscle: "all",
	equipment: [],
	level: "any",
	sort: "az",
	page: 1,
};

/** The value if it's one of the allowed ids. Repeated params count as invalid. */
function parseOption<Id extends string>(
	value: ParamValue,
	options: readonly { id: Id }[],
	fallback: Id,
): Id {
	return options.find((option) => option.id === value)?.id ?? fallback;
}

/**
 * Accepts both URL shapes: `?equipment=barbell,box` from JS updates and
 * `?equipment=barbell&equipment=box` from the no-JS GET form. Output follows
 * taxonomy order, so one selection always maps to one URL.
 */
function parseEquipment(value: ParamValue): EquipmentId[] {
	const raw = [value ?? []].flat().flatMap((part) => part.split(","));
	return equipmentOptions
		.map((option) => option.id)
		.filter((id) => raw.includes(id));
}

function parsePage(value: ParamValue): number {
	if (typeof value !== "string" || !/^\d+$/.test(value)) return 1;
	return Math.max(Number(value), 1);
}

export function parseExerciseParams(params: RawSearchParams): ExerciseQuery {
	const { exercise } = params;
	return {
		q: typeof params.q === "string" ? params.q.trim() : "",
		category: parseOption(params.category, categories, "all"),
		muscle: parseOption<MuscleFilter>(
			params.muscle,
			[allMuscles, ...muscleGroups],
			"all",
		),
		equipment: parseEquipment(params.equipment),
		level: parseOption(params.level, levels, "any"),
		sort: parseOption(params.sort, exerciseSortOptions, "az"),
		page: parsePage(params.page),
		exercise:
			typeof exercise === "string" && getExercise(exercise)
				? exercise
				: undefined,
	};
}

function matchesText(exercise: Exercise, q: string): boolean {
	const needle = q.toLowerCase();
	return [
		exercise.name,
		exercise.muscles,
		labelOf(equipmentOptions, exercise.equipment),
	].some((text) => text.toLowerCase().includes(needle));
}

export function filterExercises(
	list: Exercise[],
	query: ExerciseQuery,
): Exercise[] {
	return list.filter(
		(exercise) =>
			(query.q === "" || matchesText(exercise, query.q)) &&
			(query.category === "all" || exercise.category === query.category) &&
			(query.muscle === "all" || exercise.muscleGroup === query.muscle) &&
			(query.equipment.length === 0 ||
				query.equipment.includes(exercise.equipment)) &&
			(query.level === "any" || exercise.level === query.level),
	);
}

const levelRank: Record<Level, number> = {
	beginner: 0,
	intermediate: 1,
	advanced: 2,
};

const byName = (a: Exercise, b: Exercise) => a.name.localeCompare(b.name, "en");

export function sortExercises(list: Exercise[], sort: ExerciseSort): Exercise[] {
	const copy = [...list];
	switch (sort) {
		case "az":
			return copy.sort(byName);
		case "difficulty":
			return copy.sort(
				(a, b) => levelRank[a.level] - levelRank[b.level] || byName(a, b),
			);
		case "most-used":
			return copy.sort(
				(a, b) => b.usedIn.length - a.usedIn.length || byName(a, b),
			);
	}
}

/** Only non-default values, so `/exercises` stays `/exercises`. */
export function toSearchParams(query: ExerciseQuery): URLSearchParams {
	const params = new URLSearchParams();
	const d = defaultExerciseQuery;
	if (query.q !== d.q) params.set("q", query.q);
	if (query.category !== d.category) params.set("category", query.category);
	if (query.muscle !== d.muscle) params.set("muscle", query.muscle);
	if (query.equipment.length > 0) {
		params.set("equipment", query.equipment.join(","));
	}
	if (query.level !== d.level) params.set("level", query.level);
	if (query.sort !== d.sort) params.set("sort", query.sort);
	if (query.page !== d.page) params.set("page", String(query.page));
	if (query.exercise) params.set("exercise", query.exercise);
	return params;
}

/** Link target for a query. Keeps commas readable instead of `%2C`. */
export function exercisesHref(query: ExerciseQuery): string {
	const search = toSearchParams(query).toString().replaceAll("%2C", ",");
	return search ? `/exercises?${search}` : "/exercises";
}
