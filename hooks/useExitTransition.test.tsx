// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import type { AnimationEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountUp } from "./useCountUp";
import { useExitTransition } from "./useExitTransition";

function mockMotion(reduce: boolean) {
	window.matchMedia = ((query: string) => ({
		matches: reduce,
		media: query,
		addEventListener: () => {},
		removeEventListener: () => {},
	})) as unknown as typeof window.matchMedia;
}

const ownEnd = () => {
	const el = {};
	return { target: el, currentTarget: el } as unknown as AnimationEvent;
};

beforeEach(() => mockMotion(false));
afterEach(() => {
	// @ts-expect-error jsdom has no matchMedia; put it back the way it was.
	delete window.matchMedia;
	vi.useRealTimers();
});

describe("useExitTransition", () => {
	const byId = (v: { id: string } | undefined) => v?.id;

	it("keeps the old value on screen until its exit animation ends", () => {
		const a = { id: "a" };
		const b = { id: "b" };
		const { result, rerender } = renderHook(({ v }) => useExitTransition(v, byId), { initialProps: { v: a } });
		expect(result.current).toMatchObject({ shown: a, exiting: false });

		rerender({ v: b });
		expect(result.current).toMatchObject({ shown: a, exiting: true });

		act(() => result.current.onAnimationEnd(ownEnd()));
		expect(result.current).toMatchObject({ shown: b, exiting: false });
	});

	it("ignores animations bubbling up from children", () => {
		const { result, rerender } = renderHook(({ v }) => useExitTransition(v), { initialProps: { v: 1 } });
		rerender({ v: 2 });
		act(() => result.current.onAnimationEnd({ target: {}, currentTarget: {} } as unknown as AnimationEvent));
		expect(result.current).toMatchObject({ shown: 1, exiting: true });
	});

	it("passes live updates through while the key is the same", () => {
		const { result, rerender } = renderHook(({ v }) => useExitTransition(v, byId), {
			initialProps: { v: { id: "a", n: 1 } as { id: string; n: number } },
		});
		rerender({ v: { id: "a", n: 2 } });
		expect(result.current).toMatchObject({ shown: { n: 2 }, exiting: false });
	});

	it("has no exit from nothing, so a panel opening shows at once", () => {
		const { result, rerender } = renderHook(({ v }) => useExitTransition(v), { initialProps: { v: false } });
		rerender({ v: true });
		expect(result.current).toMatchObject({ shown: true, exiting: false });
	});

	it("skips the exit with reduced motion", () => {
		mockMotion(true);
		const { result, rerender } = renderHook(({ v }) => useExitTransition(v), { initialProps: { v: 1 } });
		rerender({ v: 2 });
		expect(result.current).toMatchObject({ shown: 2, exiting: false });
	});

	it("finishes on a timeout if animationend never comes", () => {
		vi.useFakeTimers();
		const { result, rerender } = renderHook(({ v }) => useExitTransition(v), { initialProps: { v: 1 } });
		rerender({ v: 2 });
		act(() => vi.advanceTimersByTime(600));
		expect(result.current).toMatchObject({ shown: 2, exiting: false });
	});
});

describe("useCountUp", () => {
	it("shows the final value straight away with reduced motion", () => {
		mockMotion(true);
		const { result } = renderHook(() => useCountUp(1250));
		expect(result.current).toBe(1250);
	});

	it("counts up from 0 and lands exactly on the target", () => {
		const frames: FrameRequestCallback[] = [];
		vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => frames.push(cb));
		const { result } = renderHook(() => useCountUp(100, 800));
		expect(result.current).toBe(0);

		const frame = (t: number) => act(() => frames.shift()?.(t));
		frame(0);
		frame(400);
		expect(result.current).toBeGreaterThan(50); // ease-out: past halfway at half time
		expect(result.current).toBeLessThan(100);
		frame(800);
		expect(result.current).toBe(100);
		vi.restoreAllMocks();
	});
});
