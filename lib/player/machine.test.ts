import { describe, expect, it } from "vitest";
import { resolveSession } from "@/lib/sessions/resolve";
import type { Session } from "@/lib/types/session";
import {
	type PlayerAction,
	type PlayerState,
	createPlayerState,
	currentItem,
	currentSet,
	elapsed,
	playerReducer,
	progress,
	restRemaining,
	sessionKind,
	setKey,
	toSessionLog,
} from "./machine";

const T0 = Date.UTC(2026, 10, 26, 9, 0, 0);
const sec = (s: number) => T0 + s * 1000;

/** Two items: 2 sets with 60 s rest, then 1 set with none. */
const session: Session = {
	id: "test",
	title: "Test session",
	subtitle: "Session",
	source: { kind: "library", slug: "test" },
	estMinutes: 10,
	blocks: [
		{ label: "A", items: [{ id: "squat", block: "A", name: "Barbell back squat", exerciseSlug: "barbell-back-squat", dose: { sets: 2, reps: 5, restSec: 60 } }] },
		{ label: "B", items: [{ id: "carry", block: "B", name: "Farmer's carry", exerciseSlug: "farmers-carry", dose: { sets: 1, meters: 40, restSec: 0 } }] },
	],
};

const run = (actions: PlayerAction[], from = createPlayerState(session)) => actions.reduce(playerReducer, from);
const started = () => run([{ type: "START", now: T0 }]);

describe("player machine transitions", () => {
	it("starts from ready", () => {
		const state = started();
		expect(state.status).toBe("active");
		expect(state.startedAt).toBe(T0);
		expect(currentItem(state)?.id).toBe("squat");
		expect(currentSet(state)).toBe(0);
	});

	it("completes a set into a timed rest on the next set", () => {
		const state = run([{ type: "COMPLETE_SET", now: sec(30) }], started());
		expect(state.status).toBe("resting");
		expect(state.restEndsAt).toBe(sec(90));
		expect(state.restTotalSec).toBe(60);
		expect(currentSet(state)).toBe(1);
		expect(state.done[setKey("squat", 0)]).toBe(true);
		expect(state.sets[0]).toMatchObject({ itemId: "squat", setIndex: 0, reps: 5 });
	});

	it("ends rest on a tick at or after restEndsAt, not before", () => {
		const resting = run([{ type: "COMPLETE_SET", now: sec(30) }], started());
		expect(playerReducer(resting, { type: "REST_TICK", now: sec(89) })).toBe(resting);
		const active = playerReducer(resting, { type: "REST_TICK", now: sec(90) });
		expect(active.status).toBe("active");
		expect(active.restEndsAt).toBeUndefined();
	});

	it("moves to the next item after the last set of one", () => {
		const state = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "SKIP_REST" }, { type: "COMPLETE_SET", now: sec(60) }], started());
		expect(currentItem(state)?.id).toBe("carry");
		expect(currentSet(state)).toBe(0);
	});

	it("goes straight to the next set when rest is 0", () => {
		const twoCarries: Session = {
			...session,
			blocks: [{ label: "A", items: [{ ...session.blocks[1].items[0], dose: { sets: 2, meters: 40, restSec: 0 } }] }],
		};
		const state = run([{ type: "START", now: T0 }, { type: "COMPLETE_SET", now: sec(10) }], createPlayerState(twoCarries));
		expect(state.status).toBe("active");
		expect(currentSet(state)).toBe(1);
	});

	it("completes after the last set of the last item", () => {
		const state = run(
			[{ type: "COMPLETE_SET", now: sec(30) }, { type: "SKIP_REST" }, { type: "COMPLETE_SET", now: sec(60) }, { type: "SKIP_REST" }, { type: "COMPLETE_SET", now: sec(120) }],
			started(),
		);
		expect(state.status).toBe("complete");
		expect(state.finishedAt).toBe(sec(120));
		expect(state.sets).toHaveLength(3);
		expect(state.sets[2]).toMatchObject({ itemId: "carry", meters: 40 });
	});

	it("wraps back to sets skipped with GOTO_ITEM", () => {
		const state = run(
			[{ type: "GOTO_ITEM", index: 1 }, { type: "COMPLETE_SET", now: sec(30) }],
			started(),
		);
		expect(state.status).toBe("active");
		expect(currentItem(state)?.id).toBe("squat");
		expect(currentSet(state)).toBe(0);
	});

	it("GOTO_ITEM lands on the first undone set, or past the end for a finished item", () => {
		const afterOne = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "SKIP_REST" }, { type: "GOTO_ITEM", index: 1 }, { type: "GOTO_ITEM", index: 0 }], started());
		expect(currentSet(afterOne)).toBe(1);
		const allSquats = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "SKIP_REST" }, { type: "COMPLETE_SET", now: sec(60) }, { type: "GOTO_ITEM", index: 0 }], started());
		expect(currentSet(allSquats)).toBeNull();
		expect(playerReducer(allSquats, { type: "SKIP_REST" }).status).toBe("active");
	});

	it("logs inputs over the dose defaults", () => {
		const state = run(
			[
				{ type: "UPDATE_INPUT", itemId: "squat", setIndex: 0, field: "weightKg", value: 100 },
				{ type: "UPDATE_INPUT", itemId: "squat", setIndex: 0, field: "reps", value: 4 },
				{ type: "COMPLETE_SET", now: sec(30) },
			],
			started(),
		);
		expect(state.sets[0]).toMatchObject({ weightKg: 100, reps: 4 });
	});

	it("clears an input set to undefined", () => {
		const state = run(
			[
				{ type: "UPDATE_INPUT", itemId: "squat", setIndex: 0, field: "weightKg", value: 100 },
				{ type: "UPDATE_INPUT", itemId: "squat", setIndex: 0, field: "weightKg", value: undefined },
			],
			started(),
		);
		expect(state.inputs[setKey("squat", 0)]).toEqual({});
	});

	it("records RPE for the last completed set", () => {
		const state = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "SET_RPE", value: 8 }], started());
		expect(state.rpe[setKey("squat", 0)]).toBe(8);
	});

	it("finishes early and abandons from a live state", () => {
		expect(run([{ type: "FINISH", now: sec(100) }], started())).toMatchObject({ status: "complete", finishedAt: sec(100) });
		expect(run([{ type: "ABANDON", now: sec(100) }], started())).toMatchObject({ status: "abandoned", finishedAt: sec(100) });
	});

	it("restores a snapshot of the same session only", () => {
		const snapshot = run([{ type: "COMPLETE_SET", now: sec(30) }], started());
		const fresh = createPlayerState(session);
		expect(playerReducer(fresh, { type: "RESTORE", snapshot })).toBe(snapshot);
		const other = createPlayerState({ ...session, id: "other" });
		expect(playerReducer(other, { type: "RESTORE", snapshot })).toBe(other);
	});
});

describe("illegal transitions return the same state", () => {
	const ready = createPlayerState(session);
	const active = started();
	const resting = run([{ type: "COMPLETE_SET", now: sec(30) }], active);
	const complete = run([{ type: "FINISH", now: sec(60) }], active);
	const abandoned = run([{ type: "ABANDON", now: sec(60) }], active);

	it.each<[string, PlayerState, PlayerAction]>([
		["START when active", active, { type: "START", now: sec(1) }],
		["COMPLETE_SET when ready", ready, { type: "COMPLETE_SET", now: sec(1) }],
		["COMPLETE_SET when resting", resting, { type: "COMPLETE_SET", now: sec(31) }],
		["REST_TICK when active", active, { type: "REST_TICK", now: sec(999) }],
		["ADD_REST when active", active, { type: "ADD_REST", sec: 15 }],
		["ADD_REST with 0 s", resting, { type: "ADD_REST", sec: 0 }],
		["SKIP_REST when active", active, { type: "SKIP_REST" }],
		["SET_RPE with no sets yet", active, { type: "SET_RPE", value: 8 }],
		["SET_RPE out of range", resting, { type: "SET_RPE", value: 11 }],
		["GOTO_ITEM out of range", active, { type: "GOTO_ITEM", index: 9 }],
		["GOTO_ITEM to the current item", active, { type: "GOTO_ITEM", index: 0 }],
		["PAUSE when ready", ready, { type: "PAUSE", now: sec(1) }],
		["RESUME when active", active, { type: "RESUME", now: sec(1) }],
		["FINISH when ready", ready, { type: "FINISH", now: sec(1) }],
		["ABANDON when complete", complete, { type: "ABANDON", now: sec(99) }],
		["FINISH when abandoned", abandoned, { type: "FINISH", now: sec(99) }],
		["UPDATE_INPUT when complete", complete, { type: "UPDATE_INPUT", itemId: "squat", setIndex: 0, field: "reps", value: 3 }],
		["GOTO_ITEM when complete", complete, { type: "GOTO_ITEM", index: 1 }],
	])("%s", (_name, state, action) => {
		expect(playerReducer(state, action)).toBe(state);
	});
});

describe("timers", () => {
	it("+15 s extends the rest end and total", () => {
		const resting = run([{ type: "COMPLETE_SET", now: sec(30) }], started());
		const extended = playerReducer(resting, { type: "ADD_REST", sec: 15 });
		expect(extended.restEndsAt).toBe(sec(105));
		expect(extended.restTotalSec).toBe(75);
		expect(restRemaining(extended, sec(60))).toBe(45_000);
	});

	it("skip rest returns to active immediately", () => {
		const state = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "SKIP_REST" }], started());
		expect(state.status).toBe("active");
		expect(restRemaining(state, sec(31))).toBe(0);
	});

	it("pausing during rest freezes the countdown and resume shifts restEndsAt", () => {
		const paused = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "PAUSE", now: sec(50) }], started());
		expect(paused.prevStatus).toBe("resting");
		expect(restRemaining(paused, sec(500))).toBe(40_000);
		const resumed = playerReducer(paused, { type: "RESUME", now: sec(110) });
		expect(resumed.status).toBe("resting");
		expect(resumed.restEndsAt).toBe(sec(150));
		expect(restRemaining(resumed, sec(110))).toBe(40_000);
	});

	it("elapsed excludes paused time, including a pause still open", () => {
		const paused = run([{ type: "PAUSE", now: sec(100) }], started());
		expect(elapsed(paused, sec(400))).toBe(100_000);
		const resumed = playerReducer(paused, { type: "RESUME", now: sec(160) });
		expect(resumed.pausedTotalMs).toBe(60_000);
		expect(elapsed(resumed, sec(200))).toBe(140_000);
	});

	it("elapsed freezes at finish, counting a pause open at the time", () => {
		const finished = run([{ type: "PAUSE", now: sec(100) }, { type: "FINISH", now: sec(130) }], started());
		expect(elapsed(finished, sec(9999))).toBe(100_000);
	});

	it("elapsed is 0 before start", () => {
		expect(elapsed(createPlayerState(session), sec(50))).toBe(0);
	});
});

describe("progress", () => {
	it("reports block segments and set counts", () => {
		const state = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "SKIP_REST" }, { type: "COMPLETE_SET", now: sec(60) }], started());
		const p = progress(state);
		expect(p.blocks.map((b) => b.status)).toEqual(["done", "current"]);
		expect(p).toMatchObject({ blockIndex: 1, itemIndex: 1, itemCount: 2, doneSets: 2, totalSets: 3 });
	});
});

describe("toSessionLog", () => {
	it("builds a complete log with RPE merged into its set", () => {
		const state = run(
			[
				{ type: "UPDATE_INPUT", itemId: "squat", setIndex: 0, field: "weightKg", value: 100 },
				{ type: "COMPLETE_SET", now: sec(30) },
				{ type: "SET_RPE", value: 7 },
				{ type: "SKIP_REST" },
				{ type: "COMPLETE_SET", now: sec(90) },
				{ type: "SKIP_REST" },
				{ type: "COMPLETE_SET", now: sec(600) },
			],
			started(),
		);
		const log = toSessionLog(state, "log-1", sec(9999), "  felt strong  ");
		expect(log).toMatchObject({
			id: "log-1",
			sessionId: "test",
			title: "Test session",
			source: { kind: "library", slug: "test" },
			startedAt: new Date(T0).toISOString(),
			finishedAt: new Date(sec(600)).toISOString(),
			activeSec: 600,
			status: "complete",
			kind: "strength",
			notes: "felt strong",
		});
		expect(log.sets).toHaveLength(3);
		expect(log.sets[0]).toMatchObject({ weightKg: 100, reps: 5, rpe: 7 });
		expect(log.sets[1].rpe).toBeUndefined();
	});

	it("marks an abandoned session partial and leaves out empty notes", () => {
		const state = run([{ type: "COMPLETE_SET", now: sec(30) }, { type: "ABANDON", now: sec(45) }], started());
		const log = toSessionLog(state, "log-2", sec(45), "   ");
		expect(log.status).toBe("partial");
		expect(log.sets).toHaveLength(1);
		expect(log.notes).toBeUndefined();
	});
});

describe("sessionKind", () => {
	const program = (day: number) => resolveSession({ kind: "program", slug: "hybrid-engine", week: 1, day })!;

	it("derives strength, run and mobility", () => {
		expect(sessionKind(program(0))).toBe("strength"); // Lower strength
		expect(sessionKind(program(1))).toBe("run"); // Zone 2 run
		expect(sessionKind(program(2))).toBe("strength"); // Upper: "Single-arm DB row" has reps
		expect(sessionKind(program(3))).toBe("mobility");
		expect(sessionKind(program(5))).toBe("run"); // Long effort: "Run or row" in the note
		expect(sessionKind(resolveSession({ kind: "library", slug: "engine-builder" })!)).toBe("run");
	});
});
