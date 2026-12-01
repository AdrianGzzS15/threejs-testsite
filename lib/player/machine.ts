import { getExercise } from "@/lib/data/exercises";
import type { SessionKind, SessionLog, SetLog } from "@/lib/types/log";
import type { Session, SessionItem } from "@/lib/types/session";

/**
 * Appendix F. A pure reducer: every time arrives in the action (`now`), so the
 * same state and action always give the same result, and tests control the clock.
 */
export type Status = "ready" | "active" | "resting" | "paused" | "complete" | "abandoned";

export type InputField = "weightKg" | "reps" | "seconds" | "meters";
export type SetInput = Partial<Record<InputField, number>>;

export interface PlayerState {
	status: Status;
	/** Where RESUME returns to. */
	prevStatus?: "active" | "resting";
	session: Session;
	/** Index into the flattened item list (`itemsOf`). */
	itemIndex: number;
	/** Equals the item's set count when every set of it is done. */
	setIndex: number;
	/** Keyed by `setKey(itemId, setIndex)`. */
	inputs: Record<string, SetInput>;
	done: Record<string, true>;
	rpe: Record<string, number>;
	/** Epoch ms. */
	startedAt?: number;
	pausedAt?: number;
	pausedTotalMs: number;
	restEndsAt?: number;
	restTotalSec?: number;
	finishedAt?: number;
	sets: SetLog[];
}

export type PlayerAction =
	| { type: "START"; now: number }
	| { type: "UPDATE_INPUT"; itemId: string; setIndex: number; field: InputField; value?: number }
	| { type: "COMPLETE_SET"; now: number }
	| { type: "REST_TICK"; now: number }
	| { type: "ADD_REST"; sec: number }
	| { type: "SKIP_REST" }
	| { type: "SET_RPE"; value: number }
	| { type: "GOTO_ITEM"; index: number }
	| { type: "PAUSE"; now: number }
	| { type: "RESUME"; now: number }
	| { type: "FINISH"; now: number }
	| { type: "ABANDON"; now: number }
	| { type: "RESTORE"; snapshot: PlayerState };

export const setKey = (itemId: string, setIndex: number) => `${itemId}:${setIndex}`;

export function itemsOf(session: Session): SessionItem[] {
	return session.blocks.flatMap((block) => block.items);
}

export function createPlayerState(session: Session): PlayerState {
	return {
		status: "ready",
		session,
		itemIndex: 0,
		setIndex: 0,
		inputs: {},
		done: {},
		rpe: {},
		pausedTotalMs: 0,
		sets: [],
	};
}

const isLive = (status: Status) => status === "active" || status === "resting" || status === "paused";

/** First undone set of an item, or its set count when all are done. */
function firstOpenSet(item: SessionItem, done: PlayerState["done"]): number {
	for (let set = 0; set < item.dose.sets; set++) {
		if (!done[setKey(item.id, set)]) return set;
	}
	return item.dose.sets;
}

/**
 * The next undone set after the current one, wrapping to the start so sets
 * skipped with GOTO_ITEM aren't lost. `null` means every set is done.
 */
function nextOpen(items: SessionItem[], done: PlayerState["done"], fromItem: number) {
	for (let step = 0; step < items.length; step++) {
		const index = (fromItem + step) % items.length;
		const set = firstOpenSet(items[index], done);
		if (set < items[index].dose.sets) return { itemIndex: index, setIndex: set };
	}
	return null;
}

function completeSet(state: PlayerState, now: number): PlayerState {
	const items = itemsOf(state.session);
	const item = items[state.itemIndex];
	const key = setKey(item.id, state.setIndex);
	if (state.setIndex >= item.dose.sets || state.done[key]) return state;

	const input = state.inputs[key] ?? {};
	const { dose } = item;
	const log: SetLog = {
		itemId: item.id,
		name: item.name,
		exerciseSlug: item.exerciseSlug,
		setIndex: state.setIndex,
		completedAt: new Date(now).toISOString(),
	};
	if (input.weightKg !== undefined) log.weightKg = input.weightKg;
	const reps = input.reps ?? dose.reps;
	const seconds = input.seconds ?? dose.seconds;
	const meters = input.meters ?? dose.meters;
	if (reps !== undefined) log.reps = reps;
	else if (meters !== undefined) log.meters = meters;
	else if (seconds !== undefined) log.seconds = seconds;

	const done = { ...state.done, [key]: true as const };
	const sets = [...state.sets, log];
	const next = nextOpen(items, done, state.itemIndex);
	if (!next) {
		return { ...state, done, sets, status: "complete", finishedAt: now, restEndsAt: undefined };
	}

	const resting = dose.restSec > 0;
	return {
		...state,
		done,
		sets,
		...next,
		status: resting ? "resting" : "active",
		restEndsAt: resting ? now + dose.restSec * 1000 : undefined,
		restTotalSec: resting ? dose.restSec : undefined,
	};
}

const endRest = (state: PlayerState): PlayerState => ({
	...state,
	status: "active",
	restEndsAt: undefined,
	restTotalSec: undefined,
});

/** Illegal transitions return the same reference, so React skips the re-render. */
export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
	switch (action.type) {
		case "START":
			return state.status === "ready" ? { ...state, status: "active", startedAt: action.now } : state;

		case "UPDATE_INPUT": {
			if (state.status === "complete" || state.status === "abandoned") return state;
			const key = setKey(action.itemId, action.setIndex);
			const current = state.inputs[key] ?? {};
			if (current[action.field] === action.value) return state;
			const updated = { ...current, [action.field]: action.value };
			if (action.value === undefined) delete updated[action.field];
			return { ...state, inputs: { ...state.inputs, [key]: updated } };
		}

		case "COMPLETE_SET":
			return state.status === "active" ? completeSet(state, action.now) : state;

		case "REST_TICK":
			return state.status === "resting" && state.restEndsAt !== undefined && action.now >= state.restEndsAt
				? endRest(state)
				: state;

		case "ADD_REST":
			if (state.status !== "resting" || state.restEndsAt === undefined || action.sec <= 0) return state;
			return {
				...state,
				restEndsAt: state.restEndsAt + action.sec * 1000,
				restTotalSec: (state.restTotalSec ?? 0) + action.sec,
			};

		case "SKIP_REST":
			return state.status === "resting" ? endRest(state) : state;

		case "SET_RPE": {
			const last = state.sets.at(-1);
			const allowed = state.status === "active" || state.status === "resting";
			const valid = Number.isInteger(action.value) && action.value >= 1 && action.value <= 10;
			if (!allowed || !last || !valid) return state;
			const key = setKey(last.itemId, last.setIndex);
			if (state.rpe[key] === action.value) return state;
			return { ...state, rpe: { ...state.rpe, [key]: action.value } };
		}

		case "GOTO_ITEM": {
			const items = itemsOf(state.session);
			const item = items[action.index];
			const terminal = state.status === "complete" || state.status === "abandoned";
			if (!item || terminal || action.index === state.itemIndex) return state;
			return { ...state, itemIndex: action.index, setIndex: firstOpenSet(item, state.done) };
		}

		case "PAUSE":
			if (state.status !== "active" && state.status !== "resting") return state;
			return { ...state, status: "paused", prevStatus: state.status, pausedAt: action.now };

		case "RESUME": {
			if (state.status !== "paused" || state.pausedAt === undefined) return state;
			const pausedMs = Math.max(0, action.now - state.pausedAt);
			return {
				...state,
				status: state.prevStatus ?? "active",
				prevStatus: undefined,
				pausedAt: undefined,
				pausedTotalMs: state.pausedTotalMs + pausedMs,
				// The rest keeps the time it had left when paused.
				restEndsAt: state.restEndsAt === undefined ? undefined : state.restEndsAt + pausedMs,
			};
		}

		case "FINISH":
		case "ABANDON": {
			if (!isLive(state.status)) return state;
			const pausedMs = state.pausedAt === undefined ? 0 : Math.max(0, action.now - state.pausedAt);
			return {
				...state,
				status: action.type === "FINISH" ? "complete" : "abandoned",
				prevStatus: undefined,
				pausedAt: undefined,
				pausedTotalMs: state.pausedTotalMs + pausedMs,
				restEndsAt: undefined,
				restTotalSec: undefined,
				finishedAt: action.now,
			};
		}

		case "RESTORE":
			// Only a snapshot of this same session can replace it.
			return action.snapshot.session.id === state.session.id ? action.snapshot : state;
	}
}

/* ---------- Selectors ---------- */

export function currentItem(state: PlayerState): SessionItem | null {
	return itemsOf(state.session)[state.itemIndex] ?? null;
}

/** `null` when the current item has no sets left. */
export function currentSet(state: PlayerState): number | null {
	const item = currentItem(state);
	return item && state.setIndex < item.dose.sets ? state.setIndex : null;
}

/** Milliseconds of rest left; frozen while paused, never negative. */
export function restRemaining(state: PlayerState, now: number): number {
	if (state.restEndsAt === undefined) return 0;
	return Math.max(0, state.restEndsAt - (state.pausedAt ?? now));
}

/** Active milliseconds: `(pausedAt ?? now) − startedAt − pausedTotalMs`, frozen once finished. */
export function elapsed(state: PlayerState, now: number): number {
	if (state.startedAt === undefined) return 0;
	const end = state.finishedAt ?? state.pausedAt ?? now;
	return Math.max(0, end - state.startedAt - state.pausedTotalMs);
}

export type SegmentStatus = "done" | "current" | "upcoming";

export interface Progress {
	blocks: { label: string; doneSets: number; totalSets: number; status: SegmentStatus }[];
	blockIndex: number;
	itemIndex: number;
	itemCount: number;
	doneSets: number;
	totalSets: number;
}

/** Block segments for the session bar, plus item and set counters. */
export function progress(state: PlayerState): Progress {
	const current = currentItem(state);
	let doneSets = 0;
	let totalSets = 0;
	let blockIndex = 0;
	const blocks = state.session.blocks.map((block, index) => {
		const total = block.items.reduce((sum, item) => sum + item.dose.sets, 0);
		const done = block.items.reduce(
			(sum, item) =>
				sum + Array.from({ length: item.dose.sets }, (_, s) => state.done[setKey(item.id, s)]).filter(Boolean).length,
			0,
		);
		doneSets += done;
		totalSets += total;
		const isCurrent = current !== null && block.items.some((item) => item.id === current.id);
		if (isCurrent) blockIndex = index;
		const status: SegmentStatus = done === total ? "done" : isCurrent ? "current" : "upcoming";
		return { label: block.label, doneSets: done, totalSets: total, status };
	});
	return {
		blocks,
		blockIndex,
		itemIndex: state.itemIndex,
		itemCount: itemsOf(state.session).length,
		doneSets,
		totalSets,
	};
}

/* ---------- Log ---------- */

const RUN_WORDS = /\b(run|jog|row|walk|hill|intervals?|time trial|5k|10k)\b/i;
const MOBILITY_WORDS = /\b(stretch|mobility|breath\w*)\b/i;

function isRunItem(item: SessionItem): boolean {
	// "Single-arm DB row" has reps, so it stays strength; "Row interval" is timed.
	return item.dose.reps === undefined && RUN_WORDS.test(`${item.name} ${item.dose.note ?? ""}`);
}

function isMobilityItem(item: SessionItem): boolean {
	const category = item.exerciseSlug ? getExercise(item.exerciseSlug)?.category : undefined;
	return category === "mobility" || category === "recovery" || MOBILITY_WORDS.test(item.name);
}

/** Appendix F: any run or row gives `run`; all mobility gives `mobility`; otherwise `strength`. */
export function sessionKind(session: Session): SessionKind {
	const items = itemsOf(session);
	if (items.some(isRunItem)) return "run";
	if (items.length > 0 && items.every(isMobilityItem)) return "mobility";
	return "strength";
}

/** `id` comes from the caller so the reducer and this stay pure. */
export function toSessionLog(state: PlayerState, id: string, now: number, notes?: string): SessionLog {
	const startedAt = state.startedAt ?? now;
	const log: SessionLog = {
		id,
		sessionId: state.session.id,
		title: state.session.title,
		source: state.session.source,
		startedAt: new Date(startedAt).toISOString(),
		finishedAt: new Date(state.finishedAt ?? now).toISOString(),
		activeSec: Math.round(elapsed(state, now) / 1000),
		status: state.status === "complete" ? "complete" : "partial",
		sets: state.sets.map((set) => {
			const rpe = state.rpe[setKey(set.itemId, set.setIndex)];
			return rpe === undefined ? set : { ...set, rpe };
		}),
		kind: sessionKind(state.session),
	};
	if (notes?.trim()) log.notes = notes.trim();
	return log;
}
