"use client";

import { useEffect, useEffectEvent, useMemo, useReducer, useState } from "react";
import { useInProgress, useLogs } from "@/hooks/useLogs";
import { useNow } from "@/hooks/useNow";
import { useWorkouts } from "@/hooks/useWorkouts";
import { prefill, restMessage, resumableSnapshot } from "@/lib/player/display";
import {
	type PlayerAction,
	type PlayerState,
	createPlayerState,
	currentItem,
	currentSet,
	playerReducer,
	setKey,
	toSessionLog,
} from "@/lib/player/machine";
import { fieldsFor, lastTime, newRecords } from "@/lib/player/summary";
import type { PersonalRecord } from "@/lib/progress/selectors";
import type { SessionLog } from "@/lib/types/log";
import type { Session } from "@/lib/types/session";

/** The workout player's state, persistence and actions; `Player` only renders what this returns. */
export function usePlayer(initialSession: Session) {
	const [state, dispatch] = useReducer(playerReducer, initialSession, createPlayerState);
	// A resumed snapshot carries its own copy of the session, which may differ from the current draft or workout.
	const { session } = state;
	const { inProgress, saveSnapshot, clearSnapshot } = useInProgress();
	const { logs, appendLog, updateNotes } = useLogs();
	const { dispatch: workoutsDispatch } = useWorkouts();
	const [summary, setSummary] = useState<{ log: SessionLog; records: PersonalRecord[] } | null>(null);
	const [restOver, setRestOver] = useState(false);

	const resting = state.status === "resting";
	const live = resting || state.status === "active" || state.status === "paused";
	// 250 ms while resting keeps the ring smooth; 1 s is enough for the elapsed clock.
	const now = useNow(resting ? 250 : live ? 1000 : null);
	const item = currentItem(state);
	const set = currentSet(state);
	const last = useMemo(() => (item ? lastTime(logs, item) : []), [logs, item]);
	const resumable = resumableSnapshot(inProgress, session);

	/**
	 * Every transition goes through here: the reducer is pure, so running it
	 * ahead of `dispatch` tells us the next state for persistence without an effect.
	 */
	function run(...actions: PlayerAction[]) {
		const next = actions.reduce<PlayerState>(playerReducer, state);
		if (next === state) return;
		actions.forEach(dispatch);
		if (state.status === "resting" && next.status === "active") setRestOver(true);
		if (next.status === "resting") setRestOver(false);

		if (next.status === "complete") {
			const log = toSessionLog(next, crypto.randomUUID(), next.finishedAt ?? Date.now());
			setSummary({ log, records: newRecords(log, logs, Date.now()) });
			appendLog(log);
			if (next.session.source.kind === "workout") {
				workoutsDispatch({ type: "MARK_DONE", id: next.session.source.id, isoDate: log.finishedAt });
			}
			clearSnapshot();
		} else if (next.status === "abandoned") {
			clearSnapshot();
		} else {
			saveSnapshot(next);
		}
	}

	// One timeout per rest, not a check on every tick. A sleeping tab fires it late, and REST_TICK still lands.
	const onRestEnd = useEffectEvent(() => run({ type: "REST_TICK", now: Date.now() }));
	const restEndsAt = resting ? state.restEndsAt : undefined;
	useEffect(() => {
		if (restEndsAt === undefined) return;
		const id = setTimeout(onRestEnd, Math.max(0, restEndsAt - Date.now()));
		return () => clearTimeout(id);
	}, [restEndsAt]);

	function completeSet() {
		if (!item) return;
		const key = setKey(item.id, state.setIndex);
		const weight = prefill(item, state.setIndex, last).weightKg;
		// An untouched row logs the prefilled weight from last time.
		const fill: PlayerAction[] =
			!(key in state.inputs) && weight !== undefined && fieldsFor(item).includes("weightKg")
				? [{ type: "UPDATE_INPUT", itemId: item.id, setIndex: state.setIndex, field: "weightKg", value: weight }]
				: [];
		run(...fill, { type: "COMPLETE_SET", now: Date.now() });
	}

	const restSec =
		resting && state.restEndsAt !== undefined ? Math.ceil(Math.max(0, state.restEndsAt - now) / 1000) : 0;
	const announcement = resting
		? restMessage(restSec, state.restTotalSec ?? 0)
		: restOver && item && set !== null
			? `Rest over. Set ${set + 1} of ${item.name}.`
			: restOver
				? "Rest over"
				: "";

	return {
		state,
		session,
		now,
		item,
		set,
		last,
		resting,
		restSec,
		announcement,
		resumable,
		summary,
		run,
		completeSet,
		start: () => run({ type: "START", now: Date.now() }),
		resume: () => resumable && run({ type: "RESTORE", snapshot: resumable.snapshot }),
		startOver: () => {
			clearSnapshot();
			run({ type: "START", now: Date.now() });
		},
		savePartial: () => appendLog(toSessionLog(state, crypto.randomUUID(), Date.now())),
		saveNotes: (notes: string) => summary && updateNotes(summary.log.id, notes),
	};
}
