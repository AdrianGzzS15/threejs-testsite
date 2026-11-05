"use client";

import {
	type Dispatch,
	type ReactNode,
	createContext,
	useContext,
	useEffect,
	useReducer,
} from "react";

import {
	type WorkoutsAction,
	addExerciseToDraft,
	workoutsReducer,
} from "./reducer";
import { createInitialState } from "./seed";
import { loadWorkouts, saveWorkouts } from "./storage";
import { WorkoutsState } from "../types/workout";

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

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

export function WorkoutsProvider({ children }: { children: ReactNode }) {
	const [{ workouts, ready }, dispatch] = useReducer(
		providerReducer,
		undefined,
		init,
	);

	useEffect(() => {
		dispatch({ type: "HYDRATE", state: loadWorkouts() });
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
        const newId = crypto.randomUUID();
        const now = new Date().toISOString();
        dispatch({type: "SAVE_DRAFT", newId , now})
    }

	return (
		<WorkoutsContext value={{ workouts, ready, dispatch, addExercise, saveDraft }}>
			{children}
		</WorkoutsContext>
	);
}

export function useWorkouts() {
	const value = useContext(WorkoutsContext);
	if (!value) throw new Error("useWorkouts must be used inside WorkoutsProvider");
	return value;
}
