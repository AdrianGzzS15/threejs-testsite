import type { SessionSource } from "@/lib/types/session";

/** What a Next.js page receives as `searchParams`, or a browser `URLSearchParams`. */
export type SearchParamsInput =
	| URLSearchParams
	| Record<string, string | string[] | undefined>;

function read(params: SearchParamsInput, key: string): string | undefined {
	if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
	const value = params[key];
	return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
}

/** Whole, non-negative numbers only: "3" passes, "3.5", "-1" and "3abc" don't. */
function int(value: string | undefined): number | undefined {
	return value !== undefined && /^\d+$/.test(value) ? Number(value) : undefined;
}

/**
 * The player URL as a `SessionSource` (Appendix B), or `null` if it's incomplete.
 * Range checks (does week 9 exist?) belong to the resolver, which knows the program.
 */
export function parseSessionParams(params: SearchParamsInput): SessionSource | null {
	const program = read(params, "program");
	if (program) {
		const week = int(read(params, "week"));
		const day = int(read(params, "day"));
		return week !== undefined && day !== undefined
			? { kind: "program", slug: program, week, day }
			: null;
	}
	const workout = read(params, "workout");
	if (workout) return { kind: "workout", id: workout };
	if (read(params, "draft") === "1") return { kind: "draft" };
	const session = read(params, "session");
	if (session) return { kind: "library", slug: session };
	return null;
}

/** The inverse: the player URL for a source. */
export function playerHref(source: SessionSource): string {
	switch (source.kind) {
		case "program":
			return `/workout?program=${encodeURIComponent(source.slug)}&week=${source.week}&day=${source.day}`;
		case "workout":
			return `/workout?workout=${encodeURIComponent(source.id)}`;
		case "draft":
			return "/workout?draft=1";
		case "library":
			return `/workout?session=${encodeURIComponent(source.slug)}`;
	}
}

/** Where the player's Back and Exit go: the page the session was started from. */
export function backHref(source: SessionSource): string {
	switch (source.kind) {
		case "program":
			return `/programs/${encodeURIComponent(source.slug)}`;
		case "workout":
		case "draft":
			return "/workouts";
		case "library":
			return `/sessions/${encodeURIComponent(source.slug)}`;
	}
}
