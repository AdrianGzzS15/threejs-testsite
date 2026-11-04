import { describe, expect, it } from "vitest";
import { getProgramDetail } from "@/lib/data/programDetails";
import { buildWeek, hasPlanRules, phaseOf, sessionIntent, sessionRows } from "./plan";

const hybrid = getProgramDetail("hybrid-engine")!;
const day = (week: number, name: string) => buildWeek(hybrid, week).find((d) => d.day === name)!;

describe("phaseOf", () => {
	it.each([
		[1, "Base"],
		[3, "Base"],
		[4, "Deload"],
		[5, "Build"],
		[7, "Build"],
		[8, "Deload"],
		[9, "Peak"],
		[11, "Peak"],
		[12, "Test"],
	])("week %i is %s", (week, phase) => {
		expect(phaseOf(hybrid, week)).toBe(phase);
	});

	it.each([0, 13])("throws for week %i", (week) => {
		expect(() => phaseOf(hybrid, week)).toThrow(RangeError);
	});
});

describe("hasPlanRules", () => {
	it("is true only for programs whose phases all have session rules", () => {
		expect(hasPlanRules(hybrid)).toBe(true);
		expect(hasPlanRules(getProgramDetail("foundation-strength")!)).toBe(false);
	});
});

describe("buildWeek", () => {
	it("returns 7 days, Monday first, for every week", () => {
		for (let week = 1; week <= hybrid.weeks; week++) {
			expect(buildWeek(hybrid, week).map((d) => d.day)).toEqual([
				"MON",
				"TUE",
				"WED",
				"THU",
				"FRI",
				"SAT",
				"SUN",
			]);
		}
	});

	it.each([4, 8])("shortens strength and long sessions in deload week %i", (week) => {
		expect(day(week, "MON").duration).toBe("40 min");
		expect(day(week, "WED").duration).toBe("35 min");
		expect(day(week, "SAT").duration).toBe("50 min");
		expect(day(week, "TUE").session).toBe("Zone 2 run");
	});

	it.each([
		[1, "Zone 2 run", "75 min"],
		[5, "Tempo intervals", "90 min"],
		[9, "Threshold run", "90 min"],
	])("week %i runs %s with a %s long effort", (week, tuesday, long) => {
		expect(day(week, "MON").duration).toBe("55 min");
		expect(day(week, "WED").duration).toBe("50 min");
		expect(day(week, "TUE").session).toBe(tuesday);
		expect(day(week, "SAT").duration).toBe(long);
	});

	it("uses the test-week plan in week 12", () => {
		expect(buildWeek(hybrid, 12)).toEqual([
			{ day: "MON", session: "Squat 3RM test", duration: "60 min" },
			{ day: "TUE", session: "Easy run", duration: "30 min" },
			{ day: "WED", session: "Bench & pull test", duration: "55 min" },
			{ day: "THU", session: "Mobility", duration: "20 min" },
			{ day: "FRI", session: "Rest", duration: "—" },
			{ day: "SAT", session: "10K time trial", duration: "50 min" },
			{ day: "SUN", session: "Rest", duration: "—" },
		]);
	});
});

describe("sessionRows", () => {
	it.each([
		["Base", "4 x 5 · RPE 7"],
		["Build", "5 x 4 · RPE 8"],
		["Peak", "5 x 3 · RPE 8-9"],
		["Deload", "3 x 5 · RPE 6"],
		["Test", "Ramp → 3RM · Work to 3RM"],
	] as const)("fills the main lift dose for %s", (phase, dose) => {
		expect(sessionRows("Lower strength", phase)[0].dose).toBe(dose);
		expect(sessionRows("Upper strength", phase)[0].dose).toBe(dose);
	});

	it("uses only the load in the power clean dose", () => {
		expect(sessionRows("Full-body power", "Peak")[1].dose).toBe("5 x 2 · RPE 8-9");
	});

	it("shares rows between strength days and their test sessions", () => {
		expect(sessionRows("Squat 3RM test", "Test")).toEqual(sessionRows("Lower strength", "Test"));
		expect(sessionRows("Bench & pull test", "Test")).toEqual(sessionRows("Upper strength", "Test"));
	});

	it("gives rest days a single optional walk", () => {
		expect(sessionRows("Rest", "Base")).toEqual([
			{ block: "—", movement: "Optional walk", dose: "20-40 min, easy", rest: "—" },
		]);
	});

	it("wraps runs in a warm-up and a cool-down", () => {
		expect(sessionRows("Threshold run", "Peak")).toEqual([
			{ block: "W", movement: "Dynamic warm-up", dose: "10 min", rest: "—" },
			{ block: "A", movement: "Threshold run", dose: "5 x 5 min @ threshold", rest: "—" },
			{ block: "C", movement: "Cool-down walk", dose: "5-10 min", rest: "—" },
		]);
	});

	it("has rows for every session of every week", () => {
		for (let week = 1; week <= hybrid.weeks; week++) {
			for (const { session } of buildWeek(hybrid, week)) {
				expect(sessionRows(session, phaseOf(hybrid, week)).length).toBeGreaterThan(0);
			}
		}
	});

	it("throws for phases or sessions without rules", () => {
		expect(() => sessionRows("Lower strength", "Learn")).toThrow(RangeError);
		expect(() => sessionRows("Swimming", "Base")).toThrow(RangeError);
	});
});

describe("sessionIntent", () => {
	it("gives test sessions their strength day's intent", () => {
		expect(sessionIntent("Squat 3RM test")).toBe(sessionIntent("Lower strength"));
		expect(sessionIntent("Bench & pull test")).toBe(sessionIntent("Upper strength"));
	});

	it("falls back to the aerobic intent for runs", () => {
		expect(sessionIntent("Zone 2 run")).toMatch(/^Aerobic work/);
		expect(sessionIntent("10K time trial")).toMatch(/^Aerobic work/);
	});
});
