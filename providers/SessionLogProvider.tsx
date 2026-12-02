"use client";

import { type ReactNode, createContext, useEffect, useMemo, useReducer } from "react";
import {
	IN_PROGRESS_KEY,
	IN_PROGRESS_VERSION,
	type InProgress,
	LOGS_KEY,
	LOGS_VERSION,
	type LogsAction,
	type LogsState,
	isInProgress,
	isLogList,
	logsReducer,
} from "@/lib/logs/reducer";
import type { PlayerState } from "@/lib/player/machine";
import { generateDemoLogs } from "@/lib/progress/demo";
import { clearState, loadState, saveState } from "@/lib/storage/persisted";
import type { SessionLog } from "@/lib/types/log";

interface ProviderState extends LogsState {
	ready: boolean;
}

function providerReducer(state: ProviderState, action: LogsAction): ProviderState {
	const next = logsReducer(state, action);
	const ready = state.ready || action.type === "HYDRATE";
	return next === state && ready === state.ready ? state : { ...next, ready };
}

const initial: ProviderState = { logs: [], inProgress: null, ready: false };

export interface LogsContextValue {
	logs: SessionLog[];
	ready: boolean;
	appendLog: (log: SessionLog) => void;
	updateNotes: (id: string, notes: string) => void;
	loadDemo: () => void;
	clearDemo: () => void;
}

export interface InProgressContextValue {
	inProgress: InProgress | null;
	ready: boolean;
	saveSnapshot: (snapshot: PlayerState) => void;
	clearSnapshot: () => void;
}

/**
 * Two contexts from one provider: the player saves a snapshot on every set,
 * and that shouldn't re-render the Progress page, which only reads logs.
 */
export const LogsContext = createContext<LogsContextValue | null>(null);
export const InProgressContext = createContext<InProgressContextValue | null>(null);

export function SessionLogProvider({ children }: { children: ReactNode }) {
	const [{ logs, inProgress, ready }, dispatch] = useReducer(providerReducer, initial);

	// Reload when another tab writes, so this tab never saves a stale copy over its changes.
	useEffect(() => {
		const hydrate = () =>
			dispatch({
				type: "HYDRATE",
				logs: loadState(LOGS_KEY, LOGS_VERSION, () => [], isLogList),
				inProgress: loadState(IN_PROGRESS_KEY, IN_PROGRESS_VERSION, null, isInProgress),
			});
		hydrate();
		window.addEventListener("storage", hydrate);
		return () => window.removeEventListener("storage", hydrate);
	}, []);

	// Separate effects, so saving a snapshot doesn't re-serialise every log.
	useEffect(() => {
		if (ready) saveState(LOGS_KEY, LOGS_VERSION, logs);
	}, [ready, logs]);

	useEffect(() => {
		if (!ready) return;
		if (inProgress) saveState(IN_PROGRESS_KEY, IN_PROGRESS_VERSION, inProgress);
		else clearState(IN_PROGRESS_KEY);
	}, [ready, inProgress]);

	// `dispatch` never changes, so these objects only change when their data does.
	const logsValue = useMemo<LogsContextValue>(
		() => ({
			logs,
			ready,
			appendLog: (log) => dispatch({ type: "APPEND_LOG", log }),
			updateNotes: (id, notes) => dispatch({ type: "UPDATE_NOTES", id, notes }),
			loadDemo: () => dispatch({ type: "LOAD_DEMO", logs: generateDemoLogs(Date.now()) }),
			clearDemo: () => dispatch({ type: "CLEAR_DEMO" }),
		}),
		[logs, ready],
	);

	const inProgressValue = useMemo<InProgressContextValue>(
		() => ({
			inProgress,
			ready,
			saveSnapshot: (snapshot) => dispatch({ type: "SAVE_SNAPSHOT", inProgress: { snapshot, savedAt: Date.now() } }),
			clearSnapshot: () => dispatch({ type: "CLEAR_SNAPSHOT" }),
		}),
		[inProgress, ready],
	);

	return (
		<LogsContext value={logsValue}>
			<InProgressContext value={inProgressValue}>{children}</InProgressContext>
		</LogsContext>
	);
}
