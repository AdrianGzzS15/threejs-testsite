import { describe, expect, it } from "vitest";
import { isEmail, safeNext } from "./next";

describe("safeNext", () => {
	it("keeps same-site paths", () => {
		expect(safeNext("/workouts?draft=1")).toBe("/workouts?draft=1");
		expect(safeNext(["/explore", "/x"])).toBe("/explore");
	});
	it("rejects anything that could leave the site", () => {
		for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "", undefined]) {
			expect(safeNext(bad)).toBe("/progress");
		}
	});
});

describe("isEmail", () => {
	it("checks the format only", () => {
		expect(isEmail("ana@example.com")).toBe(true);
		expect(isEmail("ana@example")).toBe(false);
		expect(isEmail("ana example.com")).toBe(false);
	});
});
