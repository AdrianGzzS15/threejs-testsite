import type { Dose } from "./exercise";

export interface WorkoutItem {
	id: string;
	exerciseSlug: string;
	dose: Dose;
}

export interface Workout {
	id: string;
	name: string;
	items: WorkoutItem[];
	createdAt: string;
	updatedAt: string;
	lastDoneAt?: string;
}

export interface WorkoutsState {
	version: 1;
	draft: Workout;
	saved: Workout[];
}
