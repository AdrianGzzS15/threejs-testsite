import type { Workout, WorkoutsState } from "@/lib/types/workout";
import { createEmptyDraft } from "./reducer";

const SEED_DATE = "2026-01-01T00:00:00.000Z";

export const seedWorkout: Workout = {
	id: "seed-lower-basics",
	name: "Lower body basics",
	createdAt: SEED_DATE,
	updatedAt: SEED_DATE,
	items: [
		{
			id: "goblet-squat",
			exerciseSlug: "goblet-squat",
			dose: { sets: 3, reps: 10, restSec: 90 },
		},
		{
			id: "romanian-deadlift",
			exerciseSlug: "romanian-deadlift",
			dose: { sets: 3, reps: 8, restSec: 120 },
		},
		{
			id: "bulgarian-split-squat",
			exerciseSlug: "bulgarian-split-squat",
			dose: { sets: 3, reps: 8, perSide: true, restSec: 60 },
		},
		{
			id: "dead-bug",
			exerciseSlug: "dead-bug",
			dose: { sets: 3, reps: 8, perSide: true, restSec: 45 },
		},
	],
};

/** A fresh object each call, so nothing can mutate a shared starting state. */
export function createInitialState(): WorkoutsState {
	return {
		version: 1,
		draft: createEmptyDraft(),
		saved: [
			{
				...seedWorkout,
				items: seedWorkout.items.map((item) => ({
					...item,
					dose: { ...item.dose },
				})),
			},
		],
	};
}
