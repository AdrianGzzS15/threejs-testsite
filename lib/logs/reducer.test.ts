import { describe, expect, it } from "vitest";
import { createPlayerState } from "@/lib/player/machine";
import { resolveSession } from "@/lib/sessions/resolve";
import type { SessionLog } from "@/lib/types/log";
import { type LogsState, isInProgress, isLogList, logsReducer } from "./reducer";

const log = (id: string, finishedAt: string, demo?: boolean): SessionLog => ({
	id,
	sessionId: "s",
	title: "Session",
	source: { kind: "draft" },
	startedAt: finishedAt,
	finishedAt,
	activeSec: 60,
	status: "complete",
	kind: "strength",
	sets: [],
	demo,
});

const empty: LogsState = { logs: [], inProgress: null };
const snapshot = createPlayerState(resolveSession({ kind: "library", slug: "kettlebell-emom" })!);

describe("logs reducer", () => {
	it("appends a log once", () => {
		const one = logsReducer(empty, { type: "APPEND_LOG", log: log("a", "2026-11-20") });
		expect(one.logs).toHaveLength(1);
		expect(logsReducer(one, { type: "APPEND_LOG", log: log("a", "2026-11-20") })).toBe(one);
	});

	it("updates notes, trimming blanks to undefined", () => {
		const state = logsReducer(empty, { type: "APPEND_LOG", log: log("a", "2026-11-20") });
		const noted = logsReducer(state, { type: "UPDATE_NOTES", id: "a", notes: " Felt good " });
		expect(noted.logs[0].notes).toBe("Felt good");
		expect(logsReducer(noted, { type: "UPDATE_NOTES", id: "a", notes: "  " }).logs[0].notes).toBeUndefined();
		expect(logsReducer(noted, { type: "UPDATE_NOTES", id: "missing", notes: "x" })).toBe(noted);
	});

	it("loads demo data next to real logs, replacing earlier demo data", () => {
		const real = logsReducer(empty, { type: "APPEND_LOG", log: log("real", "2026-11-15") });
		const once = logsReducer(real, { type: "LOAD_DEMO", logs: [log("d1", "2026-11-10", true), log("d2", "2026-11-20", true)] });
		expect(once.logs.map((l) => l.id)).toEqual(["d1", "real", "d2"]);
		const twice = logsReducer(once, { type: "LOAD_DEMO", logs: [log("d3", "2026-11-01", true)] });
		expect(twice.logs.map((l) => l.id)).toEqual(["d3", "real"]);
	});

	it("clears only demo logs", () => {
		const state = logsReducer(empty, { type: "LOAD_DEMO", logs: [log("d1", "2026-11-10", true)] });
		const withReal = logsReducer(state, { type: "APPEND_LOG", log: log("real", "2026-11-15") });
		expect(logsReducer(withReal, { type: "CLEAR_DEMO" }).logs.map((l) => l.id)).toEqual(["real"]);
		expect(logsReducer(empty, { type: "CLEAR_DEMO" })).toBe(empty);
	});

	it("saves and clears the in-progress snapshot", () => {
		const saved = logsReducer(empty, { type: "SAVE_SNAPSHOT", inProgress: { snapshot, savedAt: 1 } });
		expect(saved.inProgress?.snapshot).toBe(snapshot);
		expect(logsReducer(saved, { type: "CLEAR_SNAPSHOT" }).inProgress).toBeNull();
		expect(logsReducer(empty, { type: "CLEAR_SNAPSHOT" })).toBe(empty);
	});
});

describe("storage guards", () => {
	it("accepts valid data and rejects broken shapes", () => {
		expect(isLogList([log("a", "2026-11-20")])).toBe(true);
		expect(isLogList([{ id: "a" }])).toBe(false);
		expect(isLogList("nope")).toBe(false);
		expect(isInProgress(null)).toBe(true);
		expect(isInProgress({ snapshot, savedAt: 1 })).toBe(true);
		expect(isInProgress({ snapshot: {}, savedAt: 1 })).toBe(false);
		expect(isInProgress({ snapshot })).toBe(false);
	});
});
