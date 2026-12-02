import { getProgramDetail } from "@/lib/data/programDetails";
import type { InProgress } from "@/lib/logs/reducer";
import type { SessionLog, SetLog } from "@/lib/types/log";
import type { Dose, Session, SessionItem } from "@/lib/types/session";
import { type PlayerState, type Progress, type SetInput, itemsOf } from "./machine";

/** 45 → "45 s", 600 → "10 min", 150 → "2 min 30 s". */
export function formatDuration(sec: number): string {
	if (sec < 60) return `${sec} s`;
	const min = Math.floor(sec / 60);
	const rest = sec % 60;
	return rest === 0 ? `${min} min` : `${min} min ${rest} s`;
}

const RANGE = /^\d+–\d+$/;

/**
 * Player-facing dose, e.g. "4 × 4–6 · +10 kg · 2 min rest" or "10 min".
 * Unlike `formatDose` (the workout builder's), it drops "1 ×", hides rest on
 * single sets, shows rep ranges and loads, and falls back to the original text
 * for doses the parser couldn't read.
 */
export function formatTarget(dose: Dose): string {
	const unparsed = dose.seconds === 0 && dose.reps === undefined && dose.meters === undefined;
	if (unparsed) return dose.note ?? "—";

	const range = dose.note && RANGE.test(dose.note) ? dose.note : undefined;
	let work = "";
	if (range) work = range;
	else if (dose.reps !== undefined) work = `${dose.reps}`;
	else if (dose.seconds !== undefined) work = formatDuration(dose.seconds);
	else if (dose.meters !== undefined) work = `${dose.meters} m`;

	const parts = [`${dose.sets > 1 ? `${dose.sets} × ` : ""}${work}${dose.perSide ? " / side" : ""}`];
	if (dose.load) parts.push(dose.load);
	if (dose.sets > 1 && dose.restSec > 0) parts.push(`${formatDuration(dose.restSec)} rest`);
	if (dose.note && !range) parts.push(dose.note);
	return parts.join(" · ");
}

export interface SessionMeta {
	minutes: number;
	exercises: number;
	sets: number;
	/** "≈ 55 min · 5 exercises · 20 sets" */
	text: string;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function sessionMeta(session: Session): SessionMeta {
	const items = itemsOf(session);
	const sets = items.reduce((sum, item) => sum + item.dose.sets, 0);
	return {
		minutes: session.estMinutes,
		exercises: items.length,
		sets,
		text: `≈ ${session.estMinutes} min · ${plural(items.length, "exercise")} · ${plural(sets, "set")}`,
	};
}

/** The stored snapshot, when it belongs to this session and is still resumable. */
export function resumableSnapshot(inProgress: InProgress | null, session: Session): InProgress | null {
	if (!inProgress) return null;
	const { snapshot } = inProgress;
	if (snapshot.session.id !== session.id) return null;
	return snapshot.status === "complete" || snapshot.status === "abandoned" ? null : inProgress;
}

/** Elapsed clock for the session bar: 754_000 → "12:34", 3_723_000 → "1:02:03". */
export function formatClock(ms: number): string {
	const total = Math.floor(ms / 1000);
	const h = Math.floor(total / 3600);
	const m = Math.floor((total % 3600) / 60);
	const s = String(total % 60).padStart(2, "0");
	return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Segment caption under the block bar: "A ✓", "B · NOW" or "C1". */
export function segmentLabel(block: Progress["blocks"][number]): string {
	if (block.status === "done") return `${block.label} ✓`;
	return block.status === "current" ? `${block.label} · NOW` : block.label;
}

/** The items after the current one, for the Up next strip. */
export function upNext(state: PlayerState, count = 3): SessionItem[] {
	return itemsOf(state.session).slice(state.itemIndex + 1, state.itemIndex + 1 + count);
}

/** Only announce thresholds the rest actually passes through. */
export function restMessage(remainingSec: number, totalSec: number): string {
	if (remainingSec <= 10 && totalSec > 10) return "10 seconds left";
	if (remainingSec <= 30 && totalSec > 30) return "30 seconds left";
	return "";
}

/** Weight comes from last time; reps, seconds and metres from the dose. */
export function prefill(item: SessionItem, setIndex: number, last: SetLog[]): SetInput {
	const { dose } = item;
	return {
		weightKg: (last[setIndex] ?? last.at(-1))?.weightKg,
		reps: dose.reps,
		seconds: dose.seconds || undefined,
		meters: dose.meters,
	};
}

/** "100 × 5", "12 reps", "400 m", "30 s" or "—". */
export function describeSet(set: SetLog | SetInput | undefined): string {
	if (!set) return "—";
	if (set.reps !== undefined) return set.weightKg ? `${set.weightKg} × ${set.reps}` : `${set.reps} reps`;
	if (set.meters !== undefined) return `${set.meters} m`;
	return set.seconds !== undefined ? `${set.seconds} s` : "—";
}

/** Label for the summary's way back to where the session started. */
export function backLabel(log: SessionLog): string {
	const { source } = log;
	if (source.kind === "program") return `Back to ${getProgramDetail(source.slug)?.name ?? "program"}`;
	return source.kind === "library" ? "Back to session" : "Back to My workouts";
}
