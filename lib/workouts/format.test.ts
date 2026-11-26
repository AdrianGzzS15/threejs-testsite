import { describe, expect, it } from "vitest";
import { formatDose } from "./format";

describe("formatDose", () => {
	it("formats sets × reps with rest", () => {
		expect(formatDose({ sets: 3, reps: 10, restSec: 90 })).toBe("3 × 10 · 90 s rest");
	});

	it("marks per-side doses", () => {
		expect(formatDose({ sets: 3, reps: 8, perSide: true, restSec: 60 })).toBe(
			"3 × 8 / side · 60 s rest",
		);
	});

	it("uses seconds for timed holds", () => {
		expect(formatDose({ sets: 3, seconds: 30, restSec: 45 })).toBe("3 × 30 s · 45 s rest");
	});

	it("uses meters for carries", () => {
		expect(formatDose({ sets: 4, meters: 40, restSec: 60 })).toBe("4 × 40 m · 60 s rest");
	});

	it("says no rest when rest is 0", () => {
		expect(formatDose({ sets: 2, reps: 6, perSide: true, restSec: 0 })).toBe(
			"2 × 6 / side · no rest",
		);
	});

	it("appends the note", () => {
		expect(formatDose({ sets: 10, reps: 10, restSec: 0, note: "EMOM" })).toBe(
			"10 × 10 · no rest · EMOM",
		);
	});
});
