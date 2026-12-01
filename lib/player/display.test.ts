import { describe, expect, it } from "vitest";
import { resolveSession } from "@/lib/sessions/resolve";
import type { Dose } from "@/lib/types/session";
import { createPlayerState, playerReducer } from "./machine";
import { formatClock, formatDuration, formatTarget, resumableSnapshot, segmentLabel, sessionMeta, upNext } from "./display";

const dose = (d: Partial<Dose>): Dose => ({ sets: 1, restSec: 0, ...d });

describe("formatDuration", () => {
	it("uses seconds, minutes, or both", () => {
		expect(formatDuration(45)).toBe("45 s");
		expect(formatDuration(600)).toBe("10 min");
		expect(formatDuration(150)).toBe("2 min 30 s");
	});
});

describe("formatTarget", () => {
	it("shows sets, reps, load and rest", () => {
		expect(formatTarget(dose({ sets: 4, reps: 5, restSec: 150, load: "RPE 7" }))).toBe("4 × 5 · RPE 7 · 2 min 30 s rest");
	});
	it("shows a rep range instead of the low end", () => {
		expect(formatTarget(dose({ sets: 4, reps: 4, restSec: 120, note: "4–6" }))).toBe("4 × 4–6 · 2 min rest");
	});
	it("drops '1 ×' and rest for a single set", () => {
		expect(formatTarget(dose({ seconds: 600, restSec: 60 }))).toBe("10 min");
	});
	it("handles per-side, metres and notes", () => {
		expect(formatTarget(dose({ sets: 3, reps: 8, perSide: true, restSec: 60 }))).toBe("3 × 8 / side · 1 min rest");
		expect(formatTarget(dose({ sets: 6, meters: 20, restSec: 90 }))).toBe("6 × 20 m · 1 min 30 s rest");
		expect(formatTarget(dose({ sets: 15, reps: 10, restSec: 40, note: "EMOM" }))).toBe("15 × 10 · 40 s rest · EMOM");
	});
	it("falls back to the original text for unparsed doses", () => {
		expect(formatTarget(dose({ seconds: 0, note: "5-10 min" }))).toBe("5-10 min");
		expect(formatTarget(dose({ seconds: 0 }))).toBe("—");
	});
});

describe("sessionMeta", () => {
	it("counts exercises and sets", () => {
		const session = resolveSession({ kind: "library", slug: "kettlebell-emom" })!;
		expect(sessionMeta(session)).toMatchObject({ exercises: 1, sets: 15, text: "≈ 15 min · 1 exercise · 15 sets" });
	});
});

describe("resumableSnapshot", () => {
	const session = resolveSession({ kind: "library", slug: "kettlebell-emom" })!;
	const other = resolveSession({ kind: "library", slug: "treadmill-hills" })!;
	const active = playerReducer(createPlayerState(session), { type: "START", now: 1 });

	it("matches the same session only", () => {
		const stored = { snapshot: active, savedAt: 1 };
		expect(resumableSnapshot(stored, session)).toBe(stored);
		expect(resumableSnapshot(stored, other)).toBeNull();
		expect(resumableSnapshot(null, session)).toBeNull();
	});
	it("ignores finished or abandoned snapshots", () => {
		const abandoned = playerReducer(active, { type: "ABANDON", now: 2 });
		expect(resumableSnapshot({ snapshot: abandoned, savedAt: 2 }, session)).toBeNull();
	});
});

describe("formatClock", () => {
	it("pads seconds and adds hours only when needed", () => {
		expect(formatClock(0)).toBe("0:00");
		expect(formatClock(754_999)).toBe("12:34");
		expect(formatClock(3_723_000)).toBe("1:02:03");
	});
});

describe("segmentLabel", () => {
	const seg = { label: "B", doneSets: 0, totalSets: 3 };
	it("marks done and current blocks", () => {
		expect(segmentLabel({ ...seg, status: "done" })).toBe("B ✓");
		expect(segmentLabel({ ...seg, status: "current" })).toBe("B · NOW");
		expect(segmentLabel({ ...seg, status: "upcoming" })).toBe("B");
	});
});

describe("upNext", () => {
	const session = resolveSession({ kind: "program", slug: "hybrid-engine", week: 1, day: 0 });
	it("returns up to three items after the current one", () => {
		if (!session) return expect.fail("fixture session missing");
		const state = createPlayerState(session);
		const items = session.blocks.flatMap((block) => block.items);
		expect(upNext(state)).toEqual(items.slice(1, 4));
		expect(upNext({ ...state, itemIndex: items.length - 1 })).toEqual([]);
	});
});
