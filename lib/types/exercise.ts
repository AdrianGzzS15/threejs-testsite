export type CategoryId =
	| "strength"
	| "conditioning"
	| "core"
	| "mobility"
	| "running-drills"
	| "recovery";
export type MuscleGroupId = "chest" | "core" | "quads" | "back" | "glutes";
export type EquipmentId =
	| "barbell"
	| "dumbbell"
	| "kettlebell"
	| "bodyweight"
	| "cable"
	| "box";
export type Level = "beginner" | "intermediate" | "advanced";
export type ExerciseSort = "az" | "difficulty" | "most-used";
export type BodyView = "front" | "back";

export interface Dose {
	sets: number;
	reps?: number;
	seconds?: number;
	meters?: number;
	perSide?: boolean;
	restSec: number;
	note?: string;
	/** Loading instruction from a plan, e.g. "RPE 8" or "Work to 3RM". */
	load?: string;
}

export interface ExerciseImage {
	alt: string;
	tone: string;
	src?: string;
}

export interface Exercise {
	/** Stable ID: URLs, saved workouts and `usedIn` links all point at it. */
	slug: string;
	name: string;
	category: CategoryId;
	muscleGroup: MuscleGroupId;
	/** Display text, e.g. "Hamstrings, glutes". */
	muscles: string;
	equipment: EquipmentId;
	level: Level;
	summary: string;
	steps: string[];
	cues: [string, string, string];
	/** Display dose, e.g. "3 × 8 · RPE 7 · 3-1-1 tempo". */
	rx: string;
	/** Editable dose copied into a workout. */
	defaultDose: Dose;
	/** Variation names; they link only if an exercise with that name exists. */
	easier?: string;
	harder?: string;
	/** Program slugs. */
	usedIn: string[];
	image: ExerciseImage;
}
