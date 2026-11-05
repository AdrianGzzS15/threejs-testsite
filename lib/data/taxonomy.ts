import type {
	BodyView,
	CategoryId,
	EquipmentId,
	ExerciseSort,
	Level,
	MuscleGroupId,
} from "@/lib/types/exercise";

/** `id` goes in the URL, `label` goes in the UI. */
export interface TaxonomyEntry<Id extends string> {
	id: Id;
	label: string;
}

export type CategoryFilter = CategoryId | "all";
export type MuscleFilter = MuscleGroupId | "all";
export type LevelFilter = Level | "any";

export interface MuscleGroupEntry extends TaxonomyEntry<MuscleGroupId> {
	/** Which side of the body map shows this group. */
	view: BodyView;
	description: string;
}

export const categories: TaxonomyEntry<CategoryFilter>[] = [
	{ id: "all", label: "All" },
	{ id: "strength", label: "Strength" },
	{ id: "conditioning", label: "Conditioning" },
	{ id: "core", label: "Core" },
	{ id: "mobility", label: "Mobility" },
	{ id: "running-drills", label: "Running drills" },
	{ id: "recovery", label: "Recovery" },
];

export const allMuscles: TaxonomyEntry<"all"> = {
	id: "all",
	label: "All muscles",
};

export const muscleGroups: MuscleGroupEntry[] = [
	{
		id: "chest",
		label: "Chest & shoulders",
		view: "front",
		description: "Pressing strength through the chest, shoulders and triceps.",
	},
	{
		id: "core",
		label: "Core",
		view: "front",
		description: "Bracing and anti-rotation work that keeps the trunk stable.",
	},
	{
		id: "quads",
		label: "Quads",
		view: "front",
		description: "Squatting and jumping power from the front of the thigh.",
	},
	{
		id: "back",
		label: "Back",
		view: "back",
		description: "Pulling strength and upper-back mobility for better posture.",
	},
	{
		id: "glutes",
		label: "Glutes & hamstrings",
		view: "back",
		description: "Hip-hinge power from the back of the hips and thighs.",
	},
];

export const equipmentOptions: TaxonomyEntry<EquipmentId>[] = [
	{ id: "barbell", label: "Barbell" },
	{ id: "dumbbell", label: "Dumbbell" },
	{ id: "kettlebell", label: "Kettlebell" },
	{ id: "bodyweight", label: "Bodyweight" },
	{ id: "cable", label: "Cable / band" },
	{ id: "box", label: "Box" },
];

export const levels: TaxonomyEntry<LevelFilter>[] = [
	{ id: "any", label: "Any" },
	{ id: "beginner", label: "Beginner" },
	{ id: "intermediate", label: "Intermediate" },
	{ id: "advanced", label: "Advanced" },
];

export const exerciseSortOptions: TaxonomyEntry<ExerciseSort>[] = [
	{ id: "az", label: "A-Z" },
	{ id: "difficulty", label: "Difficulty" },
	{ id: "most-used", label: "Most used in programs" },
];

/** Label for an id; falls back to the id so a typo can't blank out the UI. */
export function labelOf<Id extends string>(
	list: readonly TaxonomyEntry<Id>[],
	id: Id,
): string {
	return list.find((entry) => entry.id === id)?.label ?? id;
}

export function muscleLabel(id: MuscleFilter): string {
	return id === "all" ? allMuscles.label : labelOf(muscleGroups, id);
}
