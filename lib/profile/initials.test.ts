import { describe, expect, it } from "vitest";
import { initialsOf } from "./initials";

describe("initialsOf", () => {
	it("takes the first and last word", () => {
		expect(initialsOf("Ana Ruiz")).toBe("AR");
		expect(initialsOf("Mary Jane van Dyke")).toBe("MD");
	});
	it("handles one word, extra spaces and lower case", () => {
		expect(initialsOf("cher")).toBe("C");
		expect(initialsOf("  theo   mensah ")).toBe("TM");
	});
	it("keeps accented letters", () => {
		expect(initialsOf("Óscar Ñúñez")).toBe("ÓÑ");
	});
	it("falls back for an empty name", () => {
		expect(initialsOf(undefined)).toBe("?");
		expect(initialsOf("   ")).toBe("?");
	});
});
