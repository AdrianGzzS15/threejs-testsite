import { getExercise } from "@/lib/data/exercises";
import { getProgramDetail } from "@/lib/data/programDetails";
import { getSession } from "@/lib/data/sessions";
import { buildWeek, hasPlanRules, sessionRows } from "@/lib/programs/plan";
import type { Session, SessionBlock, SessionItem, SessionSource } from "@/lib/types/session";
import type { Workout, WorkoutsState } from "@/lib/types/workout";
import { estimateDoseMinutes } from "@/lib/workouts/reducer";
import { parseDose } from "./dose";
import { exerciseSlugFor } from "./movement-map";

interface Row {
	block: string;
	name: string;
	dose: string;
	rest: string;
}

/** Consecutive items with the same label share a block, so "C1" and "C2" stay separate. */
function toBlocks(items: SessionItem[]): SessionBlock[] {
	const blocks: SessionBlock[] = [];
	for (const item of items) {
		const last = blocks.at(-1);
		if (last?.label === item.block) last.items.push(item);
		else blocks.push({ label: item.block, items: [item] });
	}
	return blocks;
}

function itemsFromRows(rows: Row[]): SessionItem[] {
	return rows.map((row, index) => ({
		id: `${index}-${row.block}`,
		block: row.block,
		name: row.name,
		exerciseSlug: exerciseSlugFor(row.name),
		dose: parseDose(row.dose, row.rest),
	}));
}

const minutesOf = (text: string) => Number.parseInt(text, 10) || undefined;
const titleCase = (day: string) => day[0] + day.slice(1).toLowerCase();

function fromProgram(slug: string, week: number, day: number): Session | null {
	const detail = getProgramDetail(slug);
	if (!detail || !hasPlanRules(detail)) return null;
	if (week < 1 || week > detail.phases.length || day < 0 || day > 6) return null;

	const plan = buildWeek(detail, week)[day];
	if (plan.session === "Rest") return null;

	const phase = detail.phases[week - 1];
	const rows = sessionRows(plan.session, phase).map((r) => ({ ...r, name: r.movement }));
	const items = itemsFromRows(rows);
	return {
		id: `program:${slug}:${week}:${day}`,
		title: plan.session,
		subtitle: `${detail.name} · Week ${week} · ${titleCase(plan.day)}`,
		source: { kind: "program", slug, week, day },
		estMinutes: minutesOf(plan.duration) ?? estimateDoseMinutes(items.map((i) => i.dose)),
		blocks: toBlocks(items),
	};
}

/** Saved workouts and the draft: one exercise per block, lettered A, B, C… */
function fromWorkout(workout: Workout, source: SessionSource): Session | null {
	if (workout.items.length === 0) return null;
	const items: SessionItem[] = workout.items.map((item, index) => ({
		id: item.id,
		block: String.fromCharCode(65 + (index % 26)),
		name: getExercise(item.exerciseSlug)?.name ?? item.exerciseSlug,
		exerciseSlug: item.exerciseSlug,
		dose: { ...item.dose },
	}));
	return {
		id: source.kind === "draft" ? "draft" : `workout:${workout.id}`,
		title: workout.name,
		subtitle: "My workout",
		source,
		estMinutes: estimateDoseMinutes(items.map((i) => i.dose)),
		blocks: toBlocks(items),
	};
}

function fromLibrary(slug: string): Session | null {
	const session = getSession(slug);
	if (!session) return null;
	const items = itemsFromRows(session.blocks);
	return {
		id: `library:${slug}`,
		title: session.title,
		subtitle: "Session",
		source: { kind: "library", slug },
		estMinutes: session.minutes,
		blocks: toBlocks(items),
	};
}

/**
 * One `Session` from any source, or `null` when it doesn't exist (unknown slug,
 * out-of-range week, rest day, empty draft). Draft and saved workouts live in
 * localStorage, so they need `workouts`; on the server they resolve to `null`.
 */
export function resolveSession(source: SessionSource, workouts?: WorkoutsState): Session | null {
	switch (source.kind) {
		case "program":
			return fromProgram(source.slug, source.week, source.day);
		case "library":
			return fromLibrary(source.slug);
		case "draft":
			return workouts ? fromWorkout(workouts.draft, source) : null;
		case "workout": {
			const workout = workouts?.saved.find((w) => w.id === source.id);
			return workout ? fromWorkout(workout, source) : null;
		}
	}
}

/** Draft and saved workouts can only resolve in the browser. */
export function needsClientState(source: SessionSource): boolean {
	return source.kind === "draft" || source.kind === "workout";
}
