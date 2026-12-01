import { describe, expect, it } from "vitest";
import { formatAxis, niceMax } from "./chart";

describe("niceMax", () => {
	it("rounds the demo peak up to 16k", () => expect(niceMax(13950)).toBe(16000));
	it("keeps an exact fit", () => expect(niceMax(8000)).toBe(8000));
	it("handles small and empty data", () => {
		expect(niceMax(90)).toBe(100);
		expect(niceMax(0)).toBe(4);
	});
});

describe("formatAxis", () => {
	it("abbreviates thousands", () => {
		expect(formatAxis(16000)).toBe("16k");
		expect(formatAxis(2500)).toBe("2.5k");
		expect(formatAxis(500)).toBe("500");
	});
});
