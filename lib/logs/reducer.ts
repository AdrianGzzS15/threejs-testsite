import type { PlayerState } from "@/lib/player/machine";
import type { SessionLog } from "@/lib/types/log";

export const LOGS_KEY = "kinetic.logs";
export const LOGS_VERSION = 1;
export const IN_PROGRESS_KEY = "kinetic.inProgress";
export const IN_PROGRESS_VERSION = 1;

/** The live player, saved on every transition so a reload can resume it. */
export interface InProgress {
	snapshot: PlayerState;
	/** Epoch ms of the last save, for "You have a session in progress from 9:14". */
	savedAt: number;
}

export interface LogsState {
	/** Oldest first. */
	logs: SessionLog[];
	inProgress: InProgress | null;
}

export type LogsAction =
	| { type: "HYDRATE"; logs: SessionLog[]; inProgress: InProgress | null }
	| { type: "APPEND_LOG"; log: SessionLog }
	| { type: "UPDATE_NOTES"; id: string; notes: string }
	| { type: "LOAD_DEMO"; logs: SessionLog[] }
	| { type: "CLEAR_DEMO" }
	| { type: "SAVE_SNAPSHOT"; inProgress: InProgress }
	| { type: "CLEAR_SNAPSHOT" };

export function logsReducer(state: LogsState, action: LogsAction): LogsState {
	switch (action.type) {
		case "HYDRATE":
			return { logs: action.logs, inProgress: action.inProgress };

		case "APPEND_LOG":
			if (state.logs.some((log) => log.id === action.log.id)) return state;
			return { ...state, logs: [...state.logs, action.log] };

		case "UPDATE_NOTES": {
			const notes = action.notes.trim() || undefined;
			const index = state.logs.findIndex((log) => log.id === action.id);
			if (index === -1 || state.logs[index].notes === notes) return state;
			const logs = [...state.logs];
			logs[index] = { ...logs[index], notes };
			return { ...state, logs };
		}

		case "LOAD_DEMO": {
			// Replaces any earlier demo data; real logs stay. Sorted so "oldest first" holds.
			const logs = [...state.logs.filter((log) => !log.demo), ...action.logs];
			logs.sort((a, b) => a.finishedAt.localeCompare(b.finishedAt));
			return { ...state, logs };
		}

		case "CLEAR_DEMO":
			if (!state.logs.some((log) => log.demo)) return state;
			return { ...state, logs: state.logs.filter((log) => !log.demo) };

		case "SAVE_SNAPSHOT":
			return { ...state, inProgress: action.inProgress };

		case "CLEAR_SNAPSHOT":
			return state.inProgress ? { ...state, inProgress: null } : state;
	}
}

/* ---------- Storage guards (shallow: enough to reject old or broken data) ---------- */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function isSessionLog(value: unknown): value is SessionLog {
	return (
		isRecord(value) &&
		typeof value.id === "string" &&
		typeof value.finishedAt === "string" &&
		typeof value.activeSec === "number" &&
		Array.isArray(value.sets) &&
		isRecord(value.source)
	);
}

export const isLogList = (value: unknown): value is SessionLog[] =>
	Array.isArray(value) && value.every(isSessionLog);

export function isInProgress(value: unknown): value is InProgress | null {
	if (value === null) return true;
	if (!isRecord(value) || typeof value.savedAt !== "number" || !isRecord(value.snapshot)) return false;
	const { snapshot } = value;
	return typeof snapshot.status === "string" && isRecord(snapshot.session) && Array.isArray(snapshot.sets);
}
