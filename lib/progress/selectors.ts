import { type ProgramWithDetail, getProgramDetail } from "@/lib/data/programDetails";
import { buildWeek, hasPlanRules } from "@/lib/programs/plan";
import type { SessionLog, SetLog } from "@/lib/types/log";
import type { Profile } from "@/lib/types/profile";
import type { SessionSource } from "@/lib/types/session";
import {
	addDays,
	addMonths,
	dayKey,
	daysBetween,
	fromDayKey,
	startOfDay,
	startOfMonth,
	startOfWeek,
	weekdayIndex,
} from "./dates";

/* ---------- Ranges ---------- */

export type ProgressRange = "4w" | "12w" | "1y";
export const RANGES: readonly ProgressRange[] = ["4w", "12w", "1y"];
export const DEFAULT_RANGE: ProgressRange = "12w";
export const rangeLabel: Record<ProgressRange, string> = { "4w": "4 wk", "12w": "12 wk", "1y": "year" };

export function parseRange(value: string | string[] | undefined): ProgressRange {
	const raw = Array.isArray(value) ? value[0] : value;
	return RANGES.includes(raw as ProgressRange) ? (raw as ProgressRange) : DEFAULT_RANGE;
}

/** Epoch ms, both ends inclusive. */
export interface Period {
	start: number;
	end: number;
}

/** The range ending now, and the equal period right before it. Week ranges start on a Monday. */
export function rangePeriods(range: ProgressRange, now: number): { current: Period; previous: Period } {
	if (range === "1y") {
		const start = addMonths(startOfMonth(now), -11);
		return { current: { start, end: now }, previous: { start: addMonths(start, -12), end: start - 1 } };
	}
	const weeks = range === "4w" ? 4 : 12;
	const start = addDays(startOfWeek(now), -7 * (weeks - 1));
	return { current: { start, end: now }, previous: { start: addDays(start, -7 * weeks), end: start - 1 } };
}

const at = (log: SessionLog) => Date.parse(log.finishedAt);
const inPeriod = (logs: SessionLog[], { start, end }: Period) =>
	logs.filter((log) => at(log) >= start && at(log) <= end);

/* ---------- Volume ---------- */

/** Σ weight × reps over strength sets; bodyweight sets have no weight and count 0. */
export function volumeOf(logs: SessionLog[]): number {
	let total = 0;
	for (const log of logs) {
		if (log.kind !== "strength") continue;
		for (const set of log.sets) total += (set.weightKg ?? 0) * (set.reps ?? 0);
	}
	return total;
}

export interface VolumeBar {
	label: string;
	start: number;
	volume: number;
	/** A week well below the one before it (under 80%). Always false for monthly bars. */
	deload: boolean;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Weekly bars (W1 oldest) for 4w/12w; for 1y, 12 monthly bars of average weekly volume. */
export function weeklyVolume(logs: SessionLog[], range: ProgressRange, now: number): VolumeBar[] {
	const { start } = rangePeriods(range, now).current;

	if (range === "1y") {
		return Array.from({ length: 12 }, (_, i) => {
			const monthStart = addMonths(start, i);
			const monthEnd = Math.min(addMonths(start, i + 1), now);
			const days = Math.max(1, daysBetween(monthStart, monthEnd) + (monthEnd === now ? 1 : 0));
			const volume = volumeOf(inPeriod(logs, { start: monthStart, end: monthEnd - 1 }));
			return {
				label: MONTHS[new Date(monthStart).getMonth()],
				start: monthStart,
				volume: Math.round(volume / (days / 7)),
				deload: false,
			};
		});
	}

	const weeks = range === "4w" ? 4 : 12;
	const bars = Array.from({ length: weeks }, (_, i) => {
		const weekStart = addDays(start, 7 * i);
		const volume = volumeOf(inPeriod(logs, { start: weekStart, end: addDays(weekStart, 7) - 1 }));
		return { label: `W${i + 1}`, start: weekStart, volume, deload: false };
	});
	for (let i = 1; i < bars.length; i++) {
		const before = bars[i - 1].volume;
		bars[i].deload = before > 0 && bars[i].volume > 0 && bars[i].volume < before * 0.8;
	}
	return bars;
}

/* ---------- Streak ---------- */

export interface Streak {
	current: number;
	best: number;
}

/** Consecutive logged days up to today. An unlogged today doesn't break it: the day isn't over. */
export function streak(logs: SessionLog[], now: number): Streak {
	const days = new Set(logs.filter((log) => at(log) <= now).map((log) => dayKey(at(log))));
	const today = startOfDay(now);

	let current = 0;
	let day = days.has(dayKey(today)) ? today : addDays(today, -1);
	while (days.has(dayKey(day))) {
		current++;
		day = addDays(day, -1);
	}

	let best = 0;
	let run = 0;
	let previous: number | undefined;
	for (const key of [...days].sort()) {
		const ms = fromDayKey(key);
		run = previous !== undefined && daysBetween(previous, ms) === 1 ? run + 1 : 1;
		best = Math.max(best, run);
		previous = ms;
	}
	return { current, best: Math.max(best, current) };
}

/* ---------- KPIs ---------- */

export interface Kpis {
	sessions: { value: number; delta: number };
	volumeKg: { value: number; delta: number };
	streak: Streak;
	/** Minutes, rounded. 0 when there are no sessions. */
	avgSessionMin: { value: number; delta: number };
}

function avgMinutes(complete: SessionLog[]): number {
	if (complete.length === 0) return 0;
	const total = complete.reduce((sum, log) => sum + log.activeSec, 0);
	return Math.round(total / complete.length / 60);
}

export function kpis(logs: SessionLog[], range: ProgressRange, now: number): Kpis {
	const { current, previous } = rangePeriods(range, now);
	const cur = inPeriod(logs, current);
	const prev = inPeriod(logs, previous);
	const complete = (list: SessionLog[]) => list.filter((log) => log.status === "complete");

	const sessions = complete(cur).length;
	const volume = volumeOf(cur);
	const avg = avgMinutes(complete(cur));
	return {
		sessions: { value: sessions, delta: sessions - complete(prev).length },
		volumeKg: { value: volume, delta: volume - volumeOf(prev) },
		streak: streak(logs, now),
		avgSessionMin: { value: avg, delta: avg - avgMinutes(complete(prev)) },
	};
}

/* ---------- Heatmap ---------- */

export type HeatLevel = 0 | 1 | 2;
export interface HeatCell {
	date: string;
	level: HeatLevel;
	/** Later this week; drawn empty. */
	future: boolean;
}

/**
 * 84 cells, column-major: 12 Monday-first weeks ending this week, so cell `i`
 * is column `⌊i / 7⌋`, row `i % 7`. 0 = none, 1 = mobility only, 2 = strength or run.
 */
export function heatmap84(logs: SessionLog[], now: number): HeatCell[] {
	const levels = new Map<string, HeatLevel>();
	for (const log of logs) {
		if (at(log) > now) continue;
		const key = dayKey(at(log));
		const level: HeatLevel = log.kind === "mobility" ? 1 : 2;
		levels.set(key, Math.max(levels.get(key) ?? 0, level) as HeatLevel);
	}
	const start = addDays(startOfWeek(now), -77);
	const today = startOfDay(now);
	return Array.from({ length: 84 }, (_, i) => {
		const day = addDays(start, i);
		return { date: dayKey(day), level: levels.get(dayKey(day)) ?? 0, future: day > today };
	});
}

/* ---------- Personal records ---------- */

/** Epley estimated one-rep max. */
export const epley = (weightKg: number, reps: number) => weightKg * (1 + reps / 30);

interface Lift {
	key: string;
	label: string;
	bodyweight?: boolean;
	matches: (set: SetLog) => boolean;
}

const byName = (name: string) => (set: SetLog) => set.name.trim().toLowerCase() === name;
const bySlug = (slug: string) => (set: SetLog) => set.exerciseSlug === slug;

export const PR_LIFTS: readonly Lift[] = [
	{ key: "squat", label: "Back squat", matches: bySlug("barbell-back-squat") },
	{ key: "deadlift", label: "Deadlift", matches: byName("deadlift") },
	{ key: "bench", label: "Bench", matches: byName("bench press") },
	{ key: "pull-up", label: "Pull-up", bodyweight: true, matches: bySlug("pull-up") },
];
const FIVE_K = 5000;

export interface PersonalRecord {
	key: string;
	label: string;
	kind: "lift" | "run";
	/** ISO timestamp of the set. */
	date: string;
	weightKg?: number;
	reps?: number;
	/** Weight is added to bodyweight ("BW + 15 kg"). */
	bodyweight?: boolean;
	seconds?: number;
	e1rm?: number;
	/** Against the best before this PR was set: kg for lifts, seconds for runs (negative is faster). */
	change?: number;
	isNew: boolean;
}

/**
 * Best e1RM per tracked lift and the best 5 km time, up to `now`. `change`
 * compares with the previous best at the time the PR was set.
 */
export function personalRecords(logs: SessionLog[], now: number): PersonalRecord[] {
	const sets = logs
		.filter((log) => at(log) <= now)
		.flatMap((log) => log.sets)
		.sort((a, b) => a.completedAt.localeCompare(b.completedAt));
	const isNew = (iso: string) => daysBetween(Date.parse(iso), now) < 7;
	const records: PersonalRecord[] = [];

	for (const lift of PR_LIFTS) {
		let best: SetLog | undefined;
		let previous: SetLog | undefined;
		for (const set of sets) {
			if (!lift.matches(set) || !set.weightKg || !set.reps) continue;
			if (!best || epley(set.weightKg, set.reps) > epley(best.weightKg!, best.reps!)) {
				previous = best;
				best = set;
			}
		}
		if (!best) continue;
		records.push({
			key: lift.key,
			label: lift.label,
			kind: "lift",
			date: best.completedAt,
			weightKg: best.weightKg,
			reps: best.reps,
			bodyweight: lift.bodyweight,
			e1rm: epley(best.weightKg!, best.reps!),
			change: previous ? best.weightKg! - previous.weightKg! : undefined,
			isNew: isNew(best.completedAt),
		});
	}

	let best: SetLog | undefined;
	let previous: SetLog | undefined;
	for (const set of sets) {
		if (set.meters !== FIVE_K || !set.seconds) continue;
		if (!best || set.seconds < best.seconds!) {
			previous = best;
			best = set;
		}
	}
	if (best) {
		records.push({
			key: "5k",
			label: "5 km",
			kind: "run",
			date: best.completedAt,
			seconds: best.seconds,
			change: previous ? best.seconds! - previous.seconds! : undefined,
			isNew: isNew(best.completedAt),
		});
	}
	return records;
}

/* ---------- Enrollment ---------- */

export interface NextSession {
	week: number;
	day: number;
	title: string;
	source: Extract<SessionSource, { kind: "program" }>;
}

export interface EnrollmentStatus {
	program: ProgramWithDetail;
	/** 1-based, clamped to the program length. */
	week: number;
	finished: boolean;
	/** `null` when the program is finished or has no day-by-day plan yet. */
	next: NextSession | null;
}

/**
 * Week 1 is the Monday-first week containing the start date. The next session
 * is the first non-rest day from today on that hasn't been completed.
 */
export function currentEnrollment(profile: Profile, now: number, logs: SessionLog[] = []): EnrollmentStatus | null {
	const enrollment = profile.enrollment;
	const program = enrollment && getProgramDetail(enrollment.programSlug);
	if (!enrollment || !program) return null;

	const start = fromDayKey(enrollment.startDate.slice(0, 10));
	const totalWeeks = program.phases.length;
	const beforeStart = startOfDay(now) < start;
	const fromDay = beforeStart ? start : now;
	const rawWeek = Math.floor(daysBetween(startOfWeek(start), fromDay) / 7) + 1;
	const finished = rawWeek > totalWeeks;
	const week = Math.min(Math.max(rawWeek, 1), totalWeeks);
	if (finished || !hasPlanRules(program)) return { program, week, finished, next: null };

	const done = new Set(
		logs
			.filter((log) => log.status === "complete" && log.source.kind === "program" && log.source.slug === program.slug)
			.map((log) => (log.source.kind === "program" ? `${log.source.week}:${log.source.day}` : "")),
	);
	for (let w = week, d = weekdayIndex(fromDay); w <= totalWeeks; w++, d = 0) {
		const plan = buildWeek(program, w);
		for (; d < 7; d++) {
			if (plan[d].session === "Rest" || done.has(`${w}:${d}`)) continue;
			return {
				program,
				week,
				finished,
				next: { week: w, day: d, title: plan[d].session, source: { kind: "program", slug: program.slug, week: w, day: d } },
			};
		}
	}
	return { program, week, finished, next: null };
}
