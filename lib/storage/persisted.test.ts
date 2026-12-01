import { afterEach, describe, expect, it, vi } from "vitest";
import { clearState, loadState, saveState } from "./persisted";
import { stubStorage, stubThrowingStorage } from "./test-utils";

const KEY = "kinetic.test";
const isNumberList = (data: unknown): data is number[] =>
	Array.isArray(data) && data.every((n) => typeof n === "number");

describe("persisted storage", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("round-trips data inside a versioned envelope", () => {
		const store = stubStorage();
		saveState(KEY, 1, [1, 2, 3]);
		expect(JSON.parse(store.get(KEY)!)).toEqual({ version: 1, data: [1, 2, 3] });
		expect(loadState(KEY, 1, [])).toEqual([1, 2, 3]);
	});

	it("returns the fallback when nothing is stored", () => {
		stubStorage();
		expect(loadState(KEY, 1, ["empty"])).toEqual(["empty"]);
	});

	it.each([
		["corrupt JSON", "{nope"],
		["a raw value with no envelope", "[1,2,3]"],
		["null", "null"],
	])("returns the fallback for %s", (_name, raw) => {
		stubStorage({ [KEY]: raw });
		expect(loadState(KEY, 1, [])).toEqual([]);
	});

	it("returns the fallback on a version mismatch", () => {
		stubStorage({ [KEY]: JSON.stringify({ version: 1, data: [1, 2, 3] }) });
		expect(loadState(KEY, 2, [])).toEqual([]);
	});

	it("returns the fallback when the validator rejects the data", () => {
		stubStorage({ [KEY]: JSON.stringify({ version: 1, data: ["x"] }) });
		expect(loadState(KEY, 1, [], isNumberList)).toEqual([]);
	});

	it("calls a fallback factory for a fresh value each time", () => {
		stubStorage();
		const a = loadState(KEY, 1, () => ({ n: 0 }));
		const b = loadState(KEY, 1, () => ({ n: 0 }));
		expect(a).not.toBe(b);
	});

	it("does nothing on the server, where there is no window", () => {
		vi.stubGlobal("window", undefined);
		expect(loadState(KEY, 1, "fallback")).toBe("fallback");
		expect(() => saveState(KEY, 1, "x")).not.toThrow();
		expect(() => clearState(KEY)).not.toThrow();
	});

	it("survives storage that throws", () => {
		stubThrowingStorage();
		expect(loadState(KEY, 1, "fallback")).toBe("fallback");
		expect(() => saveState(KEY, 1, "x")).not.toThrow();
		expect(() => clearState(KEY)).not.toThrow();
	});

	it("clears a key", () => {
		const store = stubStorage();
		saveState(KEY, 1, "x");
		clearState(KEY);
		expect(store.has(KEY)).toBe(false);
	});
});
