import { describe, expect, it } from "vitest";
import { programs } from "./programs";
import { getProgramDetail, getRelatedPrograms, phaseSwatch, programDetailCopy } from "./programDetails";

const details = programs.flatMap((program) => getProgramDetail(program.slug) ?? []);

describe("getProgramDetail", () => {
	it("merges the summary with the detail", () => {
		const detail = getProgramDetail("hybrid-engine")!;
		expect(detail.name).toBe("Hybrid Engine");
		expect(detail.coach.name).toBe("Theo Mensah");
	});

	it("is undefined for unknown slugs and programs without detail", () => {
		expect(getProgramDetail("does-not-exist")).toBeUndefined();
		expect(getProgramDetail("first-10k")).toBeUndefined();
	});
});

describe("program detail data", () => {
	it("covers Hybrid Engine and Foundation Strength", () => {
		expect(details.map((detail) => detail.slug).sort()).toEqual(["foundation-strength", "hybrid-engine"]);
	});

	it.each(details.map((detail) => [detail.slug, detail] as const))("%s is consistent", (_slug, detail) => {
		const summaryWeeks = programs.find((program) => program.slug === detail.slug)!.weeks;
		expect(detail.weeks).toBe(summaryWeeks);
		expect(detail.volume).toHaveLength(detail.weeks);
		expect(detail.phases).toHaveLength(detail.weeks);
		for (const phase of detail.phases) expect(detail.phaseNotes[phase]).toBeTruthy();
		expect(getRelatedPrograms(detail).map((program) => program.slug)).toEqual(detail.related);
		expect(detail.related).not.toContain(detail.slug);
	});

	it("has a swatch for every legend entry", () => {
		for (const { phase } of programDetailCopy.plan.legend) expect(phaseSwatch[phase]).toBeTruthy();
	});
});

describe("getRelatedPrograms", () => {
	it("skips slugs that no longer exist", () => {
		expect(getRelatedPrograms({ related: ["mobility-reset", "gone"] }).map((program) => program.slug)).toEqual([
			"mobility-reset",
		]);
	});
});
