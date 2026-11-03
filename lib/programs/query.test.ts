import { describe, expect, it } from "vitest";
import { programs, type Program } from "@/lib/data/programs";
import {
	countByDiscipline,
	filterPrograms,
	parseDiscipline,
	parseDay,
	parseSort,
	parseWeek,
	sortPrograms,
} from "./query";

const slugs = (list: Program[]) => list.map((program) => program.slug);

describe("filterPrograms", () => {
	it("returns every program, in list order, for All", () => {
		expect(slugs(filterPrograms(programs, "All"))).toEqual(slugs(programs));
	});

	it.each([
		[
			"Strength",
			["foundation-strength", "hypertrophy-block", "power-and-speed"],
		],
		["Hybrid", ["hybrid-engine", "one-bell-six-weeks"]],
		["Running", ["first-10k", "half-marathon-build"]],
		["Mobility", ["mobility-reset", "desk-athlete"]],
	] as const)("keeps only %s programs", (discipline, expected) => {
		expect(slugs(filterPrograms(programs, discipline))).toEqual(expected);
	});
});

describe("sortPrograms", () => {
	it("keeps list order for recommended", () => {
		expect(slugs(sortPrograms(programs, "recommended"))).toEqual(
			slugs(programs),
		);
	});

	it("orders by total weeks for shortest, keeping ties in list order", () => {
		expect(slugs(sortPrograms(programs, "shortest"))).toEqual([
			"mobility-reset",
			"power-and-speed",
			"one-bell-six-weeks",
			"desk-athlete",
			"foundation-strength",
			"hypertrophy-block",
			"first-10k",
			"hybrid-engine",
			"half-marathon-build",
		]);
	});

	it("never mutates the input", () => {
		const before = slugs(programs);
		sortPrograms(programs, "shortest");
		sortPrograms(programs, "newest");
		expect(slugs(programs)).toEqual(before);
	});

	
	it("puts the newest three first, then the rest in list order", () => {
		expect(slugs(sortPrograms(programs, "newest"))).toEqual([
			"hybrid-engine",
			"power-and-speed",
			"one-bell-six-weeks",
			"foundation-strength",
			"hypertrophy-block",
			"first-10k",
			"half-marathon-build",
			"mobility-reset",
			"desk-athlete",
		]);
	});
});


describe("filter + sort", () => {
	it("sorts Strength programs by shortest", () => {
		expect(slugs(sortPrograms(filterPrograms(programs, "Strength"), "shortest"))).toEqual([
			"power-and-speed",
			"foundation-strength",
			"hypertrophy-block",
		]);
	});
});


describe("URL parsing", () => {
	it("falls back to defaults for unknown or repeated values", () => {
		expect(parseDiscipline("running")).toBe("Running");
		expect(parseDiscipline("banana")).toBe("All");
		expect(parseDiscipline(["running", "strength"])).toBe("All");
		expect(parseSort("newest")).toBe("newest");
		expect(parseSort(undefined)).toBe("recommended");
	});
});

describe("countByDiscipline", () => {
	it("counts the full list per tab", () => {
		expect(countByDiscipline(programs)).toEqual({
			All: 9,
			Strength: 3,
			Hybrid: 2,
			Running: 2,
			Mobility: 2,
		});
	});
});

describe("parseWeek", () => {
	it.each([
		["1", 1],
		["12", 12],
	])("accepts ?week=%s", (value, week) => {
		expect(parseWeek(value, 12)).toBe(week);
	});

	it.each([[undefined], [""], ["0"], ["13"], ["-1"], ["2.5"], ["3abc"], ["abc"], [["1", "2"]]])(
		"falls back to week 3 for %j",
		(value) => {
			expect(parseWeek(value, 12)).toBe(3);
		},
	);

	it("respects the program's length", () => {
		expect(parseWeek("8", 8)).toBe(8);
		expect(parseWeek("9", 8)).toBe(3);
	});
});

describe("parseDay", () => {
	it.each([
		["0", 0],
		["6", 6],
	])("accepts ?day=%s", (value, day) => {
		expect(parseDay(value)).toBe(day);
	});

	it.each([[undefined], [""], ["7"], ["-1"], ["1.5"], ["mon"], [["1", "2"]]])("falls back to day 0 for %j", (value) => {
		expect(parseDay(value)).toBe(0);
	});
});
