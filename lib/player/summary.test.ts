import { describe, expect, it } from "vitest";
import type { SessionLog, SetLog } from "@/lib/types/log";
import type { SessionItem } from "@/lib/types/session";
import { fieldsFor, isBodyweight, lastTime, newRecords, nextProgramSession, summarize } from "./summary";

const item = (dose: SessionItem["dose"], extra: Partial<SessionItem> = {}): SessionItem => ({
	id: "i",
	block: "A",
	name: "Barbell back squat",
	exerciseSlug: "barbell-back-squat",
	dose,
	...extra,
});

const set = (over: Partial<SetLog>): SetLog => ({
	itemId: "i",
	name: "Barbell back squat",
	exerciseSlug: "barbell-back-squat",
	setIndex: 0,
	completedAt: "2026-11-01T09:00:00.000Z",
	...over,
});

const log = (id: string, finishedAt: string, sets: SetLog[]): SessionLog => ({
	id,
	sessionId: id,
	title: "T",
	source: { kind: "library", slug: "x" },
	startedAt: finishedAt,
	finishedAt,
	activeSec: 1800,
	status: "complete",
	sets,
	kind: "strength",
});

const NOW = Date.parse("2026-11-30T12:00:00.000Z");

describe("fieldsFor", () => {
	it("picks inputs from the dose", () => {
		expect(fieldsFor(item({ sets: 3, reps: 5, restSec: 90 }))).toEqual(["weightKg", "reps"]);
		expect(fieldsFor(item({ sets: 1, meters: 500, restSec: 0 }))).toEqual(["meters"]);
		expect(fieldsFor(item({ sets: 1, seconds: 600, restSec: 0 }))).toEqual(["seconds"]);
		expect(fieldsFor(item({ sets: 1, seconds: 0, restSec: 0, note: "Easy" }))).toEqual([]);
	});
});

describe("isBodyweight", () => {
	it("reads the exercise equipment", () => {
		expect(isBodyweight(item({ sets: 3, reps: 5, restSec: 0 }, { exerciseSlug: "pull-up" }))).toBe(true);
		expect(isBodyweight(item({ sets: 3, reps: 5, restSec: 0 }))).toBe(false);
		expect(isBodyweight(item({ sets: 3, reps: 5, restSec: 0 }, { exerciseSlug: undefined }))).toBe(false);
	});
});

describe("lastTime", () => {
	it("returns the newest log's sets for the movement, in order", () => {
		const old = log("a", "2026-11-01T10:00:00.000Z", [set({ weightKg: 100 })]);
		const recent = log("b", "2026-11-08T10:00:00.000Z", [set({ setIndex: 1, weightKg: 110 }), set({ setIndex: 0, weightKg: 105 })]);
		const other = log("c", "2026-11-09T10:00:00.000Z", [set({ name: "Run", exerciseSlug: undefined })]);
		const sets = lastTime([old, recent, other], item({ sets: 3, reps: 5, restSec: 90 }));
		expect(sets.map((s) => s.weightKg)).toEqual([105, 110]);
	});
	it("matches name-only items by name", () => {
		const run = log("r", "2026-11-09T10:00:00.000Z", [set({ name: "Tempo run", exerciseSlug: undefined, meters: 5000 })]);
		expect(lastTime([run], item({ sets: 1, meters: 5000, restSec: 0 }, { name: "tempo run ", exerciseSlug: undefined }))).toHaveLength(1);
	});
});

describe("summarize", () => {
	it("totals sets, volume and average RPE", () => {
		const s = summarize(log("a", "2026-11-01T10:00:00.000Z", [set({ weightKg: 100, reps: 5, rpe: 7 }), set({ weightKg: 100, reps: 4, rpe: 8 })]));
		expect(s).toEqual({ activeSec: 1800, sets: 2, volumeKg: 900, avgRpe: 7.5 });
	});
	it("has no RPE when nothing was rated", () => {
		expect(summarize(log("a", "2026-11-01T10:00:00.000Z", [])).avgRpe).toBeNull();
	});
});

describe("newRecords", () => {
	const before = log("a", "2026-11-01T10:00:00.000Z", [set({ weightKg: 100, reps: 5 })]);
	it("flags a lift that beats the previous e1RM", () => {
		const today = log("b", "2026-11-30T10:00:00.000Z", [set({ weightKg: 105, reps: 5, completedAt: "2026-11-30T09:30:00.000Z" })]);
		expect(newRecords(today, [before], NOW).map((pr) => pr.key)).toEqual(["squat"]);
	});
	it("ignores first-ever lifts and weaker sets", () => {
		const today = log("b", "2026-11-30T10:00:00.000Z", [set({ weightKg: 90, reps: 5, completedAt: "2026-11-30T09:30:00.000Z" })]);
		expect(newRecords(today, [before], NOW)).toEqual([]);
		expect(newRecords(today, [], NOW)).toEqual([]);
	});
});

describe("nextProgramSession", () => {
	it("skips rest days and crosses into the next week", () => {
		const next = nextProgramSession({ kind: "program", slug: "hybrid-engine", week: 1, day: 6 });
		expect(next?.source).toMatchObject({ kind: "program", slug: "hybrid-engine", week: 2 });
	});
	it("is null for other sources", () => {
		expect(nextProgramSession({ kind: "draft" })).toBeNull();
	});
});
