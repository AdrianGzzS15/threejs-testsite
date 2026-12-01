import { describe, expect, it } from "vitest";
import type { SessionLog, SetLog } from "@/lib/types/log";
import type { Profile } from "@/lib/types/profile";
import { addDays, dayKey, startOfDay } from "./dates";
import { DEMO_STREAK, DEMO_WEEKLY_VOLUME, generateDemoLogs, mulberry32 } from "./demo";
import { formatChange, formatClock, formatDelta, formatRecord, formatVolume } from "./format";
import {
	currentEnrollment,
	epley,
	heatmap84,
	kpis,
	parseRange,
	personalRecords,
	streak,
	weeklyVolume,
} from "./selectors";

/** Thursday 26 Nov 2026, noon local time. */
const NOW = new Date(2026, 10, 26, 12, 0).getTime();
const daysAgo = (n: number, hour = 8) => addDays(startOfDay(NOW), -n) + hour * 3_600_000;

let id = 0;
function log(at: number, overrides: Partial<SessionLog> = {}, sets: Partial<SetLog>[] = []): SessionLog {
	const iso = new Date(at).toISOString();
	return {
		id: `log-${id++}`,
		sessionId: "s",
		title: "Session",
		source: { kind: "library", slug: "x" },
		startedAt: iso,
		finishedAt: iso,
		activeSec: 3000,
		status: "complete",
		kind: "strength",
		sets: sets.map((s, i) => ({ itemId: "i", name: "Lift", setIndex: i, completedAt: iso, ...s })),
		...overrides,
	};
}

describe("with no logs", () => {
	it("every selector returns an empty, zeroed result", () => {
		expect(weeklyVolume([], "12w", NOW)).toHaveLength(12);
		expect(weeklyVolume([], "4w", NOW).every((b) => b.volume === 0 && !b.deload)).toBe(true);
		expect(weeklyVolume([], "1y", NOW)).toHaveLength(12);
		expect(kpis([], "12w", NOW)).toEqual({
			sessions: { value: 0, delta: 0 },
			volumeKg: { value: 0, delta: 0 },
			streak: { current: 0, best: 0 },
			avgSessionMin: { value: 0, delta: 0 },
		});
		expect(heatmap84([], NOW).every((c) => c.level === 0)).toBe(true);
		expect(personalRecords([], NOW)).toEqual([]);
	});
});

describe("streak", () => {
	it("counts back from yesterday when today has no log yet", () => {
		const logs = [1, 2, 3].map((n) => log(daysAgo(n)));
		expect(streak(logs, NOW)).toEqual({ current: 3, best: 3 });
	});

	it("includes today once it's logged", () => {
		const logs = [0, 1].map((n) => log(daysAgo(n)));
		expect(streak(logs, NOW).current).toBe(2);
	});

	it("stops at a gap but remembers the best run", () => {
		const logs = [1, 2, 4, 5, 6, 7].map((n) => log(daysAgo(n)));
		expect(streak(logs, NOW)).toEqual({ current: 2, best: 4 });
	});

	it("is 0 when yesterday was missed", () => {
		expect(streak([log(daysAgo(2))], NOW).current).toBe(0);
	});

	it("counts two logs on one day once", () => {
		expect(streak([log(daysAgo(1, 7)), log(daysAgo(1, 18))], NOW).current).toBe(1);
	});
});

describe("weekly volume", () => {
	const lift = { weightKg: 100, reps: 5 };

	it("splits weeks on Monday", () => {
		// NOW is Thursday, so this week's Monday is 3 days ago.
		const sundayLate = log(daysAgo(4, 23), {}, [lift]);
		const mondayEarly = log(daysAgo(3, 0.5), {}, [lift, lift]);
		const bars = weeklyVolume([sundayLate, mondayEarly], "4w", NOW);
		expect(bars.map((b) => b.volume)).toEqual([0, 0, 500, 1000]);
		expect(bars.map((b) => b.label)).toEqual(["W1", "W2", "W3", "W4"]);
		expect(new Date(bars[3].start).getDay()).toBe(1);
	});

	it("counts only weighted strength sets", () => {
		const logs = [
			log(daysAgo(1), {}, [lift, { reps: 10 }]),
			log(daysAgo(1), { kind: "run" }, [{ weightKg: 20, reps: 10 }]),
		];
		expect(weeklyVolume(logs, "4w", NOW)[3].volume).toBe(500);
	});

	it("flags a week under 80% of the one before as a deload", () => {
		const logs = [log(daysAgo(10), {}, [lift]), log(daysAgo(1), {}, [{ weightKg: 70, reps: 5 }])];
		expect(weeklyVolume(logs, "4w", NOW).map((b) => b.deload)).toEqual([false, false, false, true]);
	});

	it("shows monthly average weekly volume for 1y", () => {
		const bars = weeklyVolume([log(new Date(2026, 9, 10).getTime(), {}, [{ weightKg: 310, reps: 10 }])], "1y", NOW);
		expect(bars.at(-1)?.label).toBe("Nov");
		expect(bars.at(-2)).toMatchObject({ label: "Oct", volume: 700 }); // 3100 kg over 31 days
	});
});

describe("KPIs and deltas", () => {
	it("compares with the equal period before", () => {
		const logs = [
			log(daysAgo(1), { activeSec: 3600 }),
			log(daysAgo(2), { activeSec: 2400 }),
			log(daysAgo(3), { status: "partial" }),
			log(daysAgo(40), { activeSec: 3600 }), // prior 4 weeks
		];
		const k = kpis(logs, "4w", NOW);
		expect(k.sessions).toEqual({ value: 2, delta: 1 });
		expect(k.avgSessionMin).toEqual({ value: 50, delta: -10 });
	});

	it("formats deltas with a typographic minus", () => {
		expect(formatDelta(9, "12w")).toBe("+9 vs prior 12 wk");
		expect(formatDelta(-2, "12w", "min")).toBe("−2 min vs prior 12 wk");
		expect(formatDelta(0, "4w")).toBe("0 vs prior 4 wk");
	});

	it("formats volume", () => {
		expect(formatVolume(820)).toBe("820 kg");
		expect(formatVolume(12_620)).toBe("12.6k kg");
		expect(formatVolume(1_250_000)).toBe("1.3M kg");
	});

	it("parses ?range= with a 12w default", () => {
		expect(parseRange("4w")).toBe("4w");
		expect(parseRange(["1y"])).toBe("1y");
		expect(parseRange("nope")).toBe("12w");
		expect(parseRange(undefined)).toBe("12w");
	});
});

describe("personal records", () => {
	it("uses the Epley formula", () => {
		expect(epley(100, 0)).toBe(100);
		expect(epley(100, 5)).toBeCloseTo(116.67, 2);
		expect(epley(125, 3)).toBeCloseTo(137.5, 5);
	});

	it("picks the best e1RM, not the heaviest weight", () => {
		const squat = (weightKg: number, reps: number, n: number) =>
			log(daysAgo(n), {}, [{ name: "Barbell back squat", exerciseSlug: "barbell-back-squat", weightKg, reps, completedAt: new Date(daysAgo(n)).toISOString() }]);
		const [pr] = personalRecords([squat(110, 1, 20), squat(100, 8, 10)], NOW);
		expect(pr).toMatchObject({ label: "Back squat", weightKg: 100, reps: 8, change: -10, isNew: false });
	});

	it("marks a PR from the last 7 days as new", () => {
		const bench = log(daysAgo(6), {}, [{ name: "Bench press", weightKg: 80, reps: 5 }]);
		expect(personalRecords([bench], NOW)[0]).toMatchObject({ label: "Bench", isNew: true, change: undefined });
		expect(personalRecords([bench], addDays(NOW, 1))[0].isNew).toBe(false);
	});
});

describe("heatmap", () => {
	it("is 12 Monday-first columns of 7, ending this week", () => {
		const cells = heatmap84([], NOW);
		expect(cells).toHaveLength(84);
		expect(new Date(`${cells[0].date}T00:00`).getDay()).toBe(1);
		expect(cells[77 + 3].date).toBe(dayKey(NOW)); // last column, Thursday row
		expect(cells.slice(81).every((c) => c.future)).toBe(true);
		expect(cells[80].future).toBe(false);
	});

	it("levels: mobility only is 1, any strength or run is 2", () => {
		const logs = [log(daysAgo(1), { kind: "mobility" }), log(daysAgo(2), { kind: "mobility" }), log(daysAgo(2, 18), { kind: "run" })];
		const byDate = new Map(heatmap84(logs, NOW).map((c) => [c.date, c.level]));
		expect(byDate.get(dayKey(daysAgo(1)))).toBe(1);
		expect(byDate.get(dayKey(daysAgo(2)))).toBe(2);
		expect(byDate.get(dayKey(daysAgo(3)))).toBe(0);
	});
});

describe("current enrollment", () => {
	const profile = (startDate: string): Profile => ({ signedIn: true, checkIns: [], enrollment: { programSlug: "hybrid-engine", startDate } });

	it("finds the week and today's session", () => {
		// Started Monday 16 Nov, so 26 Nov is Thursday of week 2: Mobility.
		const status = currentEnrollment(profile("2026-11-16"), NOW)!;
		expect(status).toMatchObject({ week: 2, finished: false });
		expect(status.next).toMatchObject({ week: 2, day: 3, title: "Mobility" });
	});

	it("skips sessions already completed and rest days", () => {
		const done = log(daysAgo(0), { source: { kind: "program", slug: "hybrid-engine", week: 2, day: 3 } });
		expect(currentEnrollment(profile("2026-11-16"), NOW, [done])!.next).toMatchObject({ week: 2, day: 4 });
		const sunday = new Date(2026, 10, 29, 9).getTime();
		expect(currentEnrollment(profile("2026-11-16"), sunday)!.next).toMatchObject({ week: 3, day: 0 });
	});

	it("starts at week 1 for a future start date, and ends after the last week", () => {
		expect(currentEnrollment(profile("2026-12-02"), NOW)!.next).toMatchObject({ week: 1, day: 2 });
		expect(currentEnrollment(profile("2026-01-05"), NOW)).toMatchObject({ finished: true, next: null, week: 12 });
	});

	it("returns null without an enrollment, and no next session without plan rules", () => {
		expect(currentEnrollment({ signedIn: false, checkIns: [] }, NOW)).toBeNull();
		const foundation = { ...profile("2026-11-16"), enrollment: { programSlug: "foundation-strength", startDate: "2026-11-16" } };
		expect(currentEnrollment(foundation, NOW)?.next).toBeNull();
	});
});

describe("demo generator", () => {
	const logs = generateDemoLogs(NOW);

	it("is stable for the same seed and differs for another", () => {
		expect(generateDemoLogs(NOW)).toEqual(logs);
		expect(generateDemoLogs(NOW, 7)).not.toEqual(logs);
		const a = mulberry32(42);
		const b = mulberry32(42);
		expect([a(), a(), a()]).toEqual([b(), b(), b()]);
	});

	it("marks every log as demo and ends before today", () => {
		expect(logs.every((l) => l.demo === true)).toBe(true);
		expect(logs.every((l) => Date.parse(l.finishedAt) < startOfDay(NOW) + 86_400_000)).toBe(true);
		expect(logs.every((l) => Date.parse(l.startedAt) < startOfDay(NOW))).toBe(true);
	});

	it("matches the weekly volume curve within 1%", () => {
		const bars = weeklyVolume(logs, "12w", NOW);
		bars.forEach((bar, i) => {
			expect(Math.abs(bar.volume - DEMO_WEEKLY_VOLUME[i]) / DEMO_WEEKLY_VOLUME[i]).toBeLessThan(0.01);
		});
		expect(bars.filter((b) => b.deload).map((b) => b.label)).toEqual(["W4", "W8"]);
	});

	it("has a current streak of 9", () => {
		expect(streak(logs, NOW).current).toBe(DEMO_STREAK);
	});

	it("produces the Appendix G personal records", () => {
		const prs = Object.fromEntries(personalRecords(logs, NOW).map((pr) => [pr.label, pr]));
		const row = (label: string) => [formatRecord(prs[label]), formatChange(prs[label]), prs[label].isNew];
		expect(row("Back squat")).toEqual(["125 kg × 3", "+10 kg", true]);
		expect(row("Deadlift")).toEqual(["160 kg × 2", "+12.5 kg", false]);
		expect(row("Bench")).toEqual(["85 kg × 5", "+5 kg", false]);
		expect(row("Pull-up")).toEqual(["BW + 15 kg × 4", "—", false]);
		expect(row("5 km")).toEqual(["23:41", "−1:12", true]);
		expect(dayKey(Date.parse(prs["Deadlift"].date))).toBe(dayKey(daysAgo(11)));
	});

	it.each([0, 1, 2, 3, 4, 5, 6])("holds its streak, PRs and past weeks when loaded %i days later", (offset) => {
		const now = addDays(NOW, offset);
		const shifted = generateDemoLogs(now);
		expect(streak(shifted, now).current).toBe(DEMO_STREAK);
		expect(personalRecords(shifted, now).map(formatRecord)).toEqual(["125 kg × 3", "160 kg × 2", "85 kg × 5", "BW + 15 kg × 4", "23:41"]);
		weeklyVolume(shifted, "12w", now)
			.slice(0, 11)
			.forEach((bar, i) => expect(Math.abs(bar.volume - DEMO_WEEKLY_VOLUME[i]) / DEMO_WEEKLY_VOLUME[i]).toBeLessThan(0.01));
	});

	it("formats clock times", () => {
		expect(formatClock(1421)).toBe("23:41");
		expect(formatClock(3725)).toBe("1:02:05");
	});
});
