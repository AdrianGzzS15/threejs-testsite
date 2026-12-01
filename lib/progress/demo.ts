import type { SessionKind, SessionLog, SetLog } from "@/lib/types/log";
import { addDays, dayKey, daysBetween, startOfDay, startOfWeek, weekdayIndex } from "./dates";

/** Small seeded PRNG: the same seed always gives the same sequence. */
export function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Appendix G, oldest week first. Weeks 4 and 8 are deloads. */
export const DEMO_WEEKLY_VOLUME = [8200, 8900, 9650, 6100, 9800, 10550, 11200, 7300, 11840, 12620, 13110, 13950];
export const DEMO_STREAK = 9;
const SKIP_EVERY = 11;
const DELOAD_WEEKS = new Set([3, 7]);

type DayPlan = { title: string; kind: SessionKind; minutes: number } | null;
/** Mon lower, Tue run, Wed upper, Thu mobility, Fri power, Sat long, Sun rest. */
const WEEK: DayPlan[] = [
	{ title: "Lower strength", kind: "strength", minutes: 55 },
	{ title: "Zone 2 run", kind: "run", minutes: 40 },
	{ title: "Upper strength", kind: "strength", minutes: 50 },
	{ title: "Mobility", kind: "mobility", minutes: 20 },
	{ title: "Full-body power", kind: "strength", minutes: 45 },
	{ title: "Long effort", kind: "run", minutes: 75 },
	null,
];
const RECOVERY: DayPlan = { title: "Recovery walk & stretch", kind: "mobility", minutes: 20 };

/** A set whose weight is filled in later so the week hits its volume target. */
type DraftSet = Omit<SetLog, "completedAt"> & { filler?: boolean };

const set = (name: string, sets: number, reps: number, weightKg?: number, exerciseSlug?: string): DraftSet[] =>
	Array.from({ length: sets }, (_, setIndex) => ({ itemId: name, name, exerciseSlug, setIndex, reps, weightKg }));
const filler = (name: string, sets: number, reps: number): DraftSet[] =>
	set(name, sets, reps).map((s) => ({ ...s, filler: true }));

/** Background loads stay under the PR sets below, so those remain the bests. */
function plannedSets(weekday: number, week: number): DraftSet[] {
	const deload = DELOAD_WEEKS.has(week) ? 0.8 : 1;
	const kg = (base: number, step: number, cap: number) => Math.round(Math.min(base + step * week, cap) * deload * 2) / 2;
	switch (weekday) {
		case 0:
			return [
				...set("Barbell back squat", 4, 5, kg(80, 2.5, 105), "barbell-back-squat"),
				...filler("Romanian deadlift", 3, 8),
				...filler("Bulgarian split squat", 3, 8),
			];
		case 1:
			return [{ itemId: "run", name: "Zone 2 run", setIndex: 0, seconds: 2400, meters: 6500 }];
		case 2:
			return [
				...set("Bench press", 4, 5, kg(57.5, 1.5, 75)),
				...set("Weighted pull-up", 3, 5, undefined, "pull-up"),
				...filler("Single-arm DB row", 3, 10),
				...filler("Landmine press", 3, 8),
			];
		case 3:
		case 6:
			return [...set("Hip 90/90 switch", 2, 8, undefined, "hip-90-90-switch"), ...set("Couch stretch", 2, 1)];
		case 4:
			return [...set("Deadlift", 3, 3, kg(100, 2.5, 127.5)), ...filler("Hang power clean", 5, 2), ...filler("Kettlebell swing", 10, 10)];
		case 5:
			return [{ itemId: "long", name: "Long effort", setIndex: 0, seconds: 4500, meters: 12000 }];
		default:
			return [];
	}
}

/** Appendix G PRs (`daysAgo` ≤ 22) and the earlier bests their "change" compares against. */
const EVENTS: { daysAgo: number; kind: SessionKind; sets: DraftSet[] }[] = [
	{ daysAgo: 60, kind: "run", sets: [{ itemId: "5k", name: "5 km run", setIndex: 0, meters: 5000, seconds: 1540 }] },
	{ daysAgo: 39, kind: "strength", sets: set("Bench press", 1, 5, 80) },
	{ daysAgo: 32, kind: "strength", sets: set("Deadlift", 1, 2, 147.5) },
	{ daysAgo: 30, kind: "run", sets: [{ itemId: "5k", name: "5 km run", setIndex: 0, meters: 5000, seconds: 1493 }] },
	{ daysAgo: 27, kind: "strength", sets: set("Barbell back squat", 1, 3, 115, "barbell-back-squat") },
	{ daysAgo: 22, kind: "strength", sets: set("Weighted pull-up", 1, 4, 15, "pull-up") },
	{ daysAgo: 18, kind: "strength", sets: set("Bench press", 1, 5, 85) },
	{ daysAgo: 11, kind: "strength", sets: set("Deadlift", 1, 2, 160) },
	{ daysAgo: 6, kind: "strength", sets: set("Barbell back squat", 1, 3, 125, "barbell-back-squat") },
	{ daysAgo: 2, kind: "run", sets: [{ itemId: "5k", name: "5 km run", setIndex: 0, meters: 5000, seconds: 1421 }] },
];

interface Draft {
	day: number;
	week: number;
	weekday: number;
	plan: NonNullable<DayPlan>;
	sets: DraftSet[];
}

/**
 * Deterministic demo logs: 12 weeks ending yesterday, so today is still open.
 * The last `DEMO_STREAK` days are always logged and the day before is always
 * skipped, which pins the current streak. Every log is marked `demo: true`.
 */
export function generateDemoLogs(now: number, seed = 42): SessionLog[] {
	const rng = mulberry32(seed);
	const today = startOfDay(now);
	const start = addDays(startOfWeek(now), -77);
	const forcedOn = new Set([...Array.from({ length: DEMO_STREAK }, (_, i) => i + 1), ...EVENTS.map((e) => e.daysAgo)]);
	const drafts: Draft[] = [];

	const days: number[] = [];
	for (let day = start; day < today; day = addDays(day, 1)) days.push(day);

	// One random skip in every 11-day window: evenly spread, so skips never cluster into an empty week.
	const skipped = new Set<number>([addDays(today, -(DEMO_STREAK + 1))]);
	for (let w = 0; w < days.length; w += SKIP_EVERY) {
		const day = days[Math.min(days.length - 1, w + Math.floor(rng() * SKIP_EVERY))];
		if (!forcedOn.has(daysBetween(day, today))) skipped.add(day);
	}

	for (const day of days) {
		const daysAgo = daysBetween(day, today);
		const weekday = weekdayIndex(day);
		const week = Math.floor(daysBetween(start, day) / 7);
		const plan = WEEK[weekday] ?? (daysAgo <= DEMO_STREAK ? RECOVERY : null);
		if (skipped.has(day) || !plan) continue;
		drafts.push({ day, week, weekday, plan, sets: plannedSets(weekday, week) });
	}

	for (const event of EVENTS) {
		const day = addDays(today, -event.daysAgo);
		if (day < start) continue;
		const match = drafts.find((d) => d.day === day && d.plan.kind === event.kind);
		if (match) {
			match.sets.push(...event.sets);
		} else {
			const title = event.kind === "run" ? "5 km time trial" : "Heavy top sets";
			const week = Math.floor(daysBetween(start, day) / 7);
			drafts.push({ day, week, weekday: weekdayIndex(day), plan: { title, kind: event.kind, minutes: 30 }, sets: event.sets });
		}
	}

	fillVolume(drafts);
	return drafts
		.sort((a, b) => a.day - b.day)
		.map((draft, index) => toLog(draft, index, rng));
}

/** Sets every filler weight in a week so the week's strength volume matches its target. */
function fillVolume(drafts: Draft[]) {
	for (let week = 0; week < DEMO_WEEKLY_VOLUME.length; week++) {
		const sets = drafts.filter((d) => d.week === week && d.plan.kind === "strength").flatMap((d) => d.sets);
		const fixed = sets.filter((s) => !s.filler).reduce((sum, s) => sum + (s.weightKg ?? 0) * (s.reps ?? 0), 0);
		const fillerReps = sets.filter((s) => s.filler).reduce((sum, s) => sum + (s.reps ?? 0), 0);
		if (fillerReps === 0) continue;
		const weight = Math.max(2.5, Math.round(((DEMO_WEEKLY_VOLUME[week] - fixed) / fillerReps) * 2) / 2);
		for (const s of sets) if (s.filler) s.weightKg = weight;
	}
}

function toLog({ day, week, weekday, plan, sets }: Draft, index: number, rng: () => number): SessionLog {
	const startedAt = day + (7 * 60 + Math.floor(rng() * 60)) * 60_000;
	const activeSec = Math.round(plan.minutes * 60 * (0.9 + rng() * 0.2));
	const step = Math.floor((activeSec * 1000) / (sets.length + 1));
	return {
		id: `demo-${dayKey(day)}-${index}`,
		sessionId: `demo:${plan.title}`,
		title: plan.title,
		source: { kind: "program", slug: "hybrid-engine", week: week + 1, day: weekday },
		startedAt: new Date(startedAt).toISOString(),
		finishedAt: new Date(startedAt + activeSec * 1000).toISOString(),
		activeSec,
		status: "complete",
		kind: plan.kind,
		demo: true,
		sets: sets.map((draft, i) => {
			const { filler, ...s } = draft;
			void filler; // internal marker, not part of SetLog
			return { ...s, completedAt: new Date(startedAt + step * (i + 1)).toISOString() };
		}),
	};
}

export const isDemoLog = (log: SessionLog) => log.demo === true;
