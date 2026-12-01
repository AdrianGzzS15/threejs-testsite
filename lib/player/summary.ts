import { getExercise } from "@/lib/data/exercises";
import { personalRecords, volumeOf, type PersonalRecord } from "@/lib/progress/selectors";
import { resolveSession } from "@/lib/sessions/resolve";
import type { SessionLog, SetLog } from "@/lib/types/log";
import type { Session, SessionItem, SessionSource } from "@/lib/types/session";
import type { InputField } from "./machine";

/** Inputs a set row shows: KG + REPS for rep work, SEC or M for timed work, none for unparsed doses. */
export function fieldsFor(item: SessionItem): InputField[] {
	const { dose } = item;
	if (dose.reps !== undefined) return ["weightKg", "reps"];
	if (dose.meters !== undefined) return ["meters"];
	if (dose.seconds) return ["seconds"];
	return [];
}

/** Bodyweight moves log added load ("+KG"). */
export const isBodyweight = (item: SessionItem) =>
	item.exerciseSlug !== undefined && getExercise(item.exerciseSlug)?.equipment === "bodyweight";

const sameMovement = (item: SessionItem) => (set: SetLog) =>
	item.exerciseSlug ? set.exerciseSlug === item.exerciseSlug : set.name.trim().toLowerCase() === item.name.trim().toLowerCase();

/** Sets from the most recent log containing this movement, ordered by set index. */
export function lastTime(logs: SessionLog[], item: SessionItem): SetLog[] {
	const matches = sameMovement(item);
	let latest: SessionLog | undefined;
	for (const log of logs) {
		if (log.sets.some(matches) && (!latest || log.finishedAt > latest.finishedAt)) latest = log;
	}
	return latest ? latest.sets.filter(matches).sort((a, b) => a.setIndex - b.setIndex) : [];
}

export interface SessionSummary {
	activeSec: number;
	sets: number;
	volumeKg: number;
	/** `null` when no set was rated. */
	avgRpe: number | null;
}

export function summarize(log: SessionLog): SessionSummary {
	const rated = log.sets.flatMap((set) => (set.rpe === undefined ? [] : [set.rpe]));
	return {
		activeSec: log.activeSec,
		sets: log.sets.length,
		volumeKg: volumeOf([log]),
		avgRpe: rated.length ? Math.round((rated.reduce((a, b) => a + b, 0) / rated.length) * 10) / 10 : null,
	};
}

/** Records this log set that beat a previous best. A first-ever lift is not a PR. */
export function newRecords(log: SessionLog, previous: SessionLog[], now: number): PersonalRecord[] {
	const before = new Map(personalRecords(previous, now).map((pr) => [pr.key, pr]));
	const inLog = new Set(log.sets.map((set) => set.completedAt));
	return personalRecords([...previous, log], now).filter((pr) => {
		const old = before.get(pr.key);
		if (!old || !inLog.has(pr.date)) return false;
		return pr.kind === "run" ? pr.seconds! < old.seconds! : pr.e1rm! > old.e1rm!;
	});
}

/** The next non-rest program day after this one, within two weeks; `null` past the last week. */
export function nextProgramSession(source: SessionSource): Session | null {
	if (source.kind !== "program") return null;
	for (let step = 1; step <= 14; step++) {
		const index = source.day + step;
		const next = resolveSession({ ...source, week: source.week + Math.floor(index / 7), day: index % 7 });
		if (next) return next;
	}
	return null;
}
