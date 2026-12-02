"use client";

import {
	type Dispatch,
	type ReactNode,
	createContext,
	useEffect,
	useReducer,
} from "react";
import type { WorkoutsState } from "@/lib/types/workout";
import {
	type WorkoutsAction,
	addExerciseToDraft,
	workoutsReducer,
} from "@/lib/workouts/reducer";
import { createInitialState } from "@/lib/workouts/seed";
import { loadWorkouts, saveWorkouts } from "@/lib/workouts/storage";

interface ProviderState {
	workouts: WorkoutsState;
	ready: boolean;
}

function providerReducer(
	state: ProviderState,
	action: WorkoutsAction,
): ProviderState {
	return {
		workouts: workoutsReducer(state.workouts, action),
		ready: state.ready || action.type === "HYDRATE",
	};
}

function init(): ProviderState {
	return { workouts: createInitialState(), ready: false };
}

interface WorkoutsContextValue extends ProviderState {
	dispatch: Dispatch<WorkoutsAction>;
	addExercise: (slug: string) => boolean;
	saveDraft: () => void;
}

export const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

export function WorkoutsProvider({ children }: { children: ReactNode }) {
	const [{ workouts, ready }, dispatch] = useReducer(
		providerReducer,
		undefined,
		init,
	);

	// Reload when another tab writes, so this tab never saves a stale copy over its changes.
	useEffect(() => {
		const hydrate = () => dispatch({ type: "HYDRATE", state: loadWorkouts() });
		hydrate();
		window.addEventListener("storage", hydrate);
		return () => window.removeEventListener("storage", hydrate);
	}, []);

	useEffect(() => {
		if (ready) saveWorkouts(workouts);
	}, [ready, workouts]);

	function addExercise(slug: string) {
		const { added } = addExerciseToDraft(workouts, slug);
		dispatch({ type: "ADD_EXERCISE", slug });
		return added;
	}

	function saveDraft() {
		const newId = self.crypto.randomUUID();
		const now = new Date().toISOString();
		dispatch({ type: "SAVE_DRAFT", newId, now });
	}

	return (
		<WorkoutsContext value={{ workouts, ready, dispatch, addExercise, saveDraft }}>
			{children}
		</WorkoutsContext>
	);
}
