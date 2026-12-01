import type { Dose } from "./exercise";

export type { Dose };

/**
 * Where a session comes from. `kind` is the discriminant: checking it narrows
 * the type, so `source.slug` only compiles inside a branch where it exists.
 */
export type SessionSource =
	| { kind: "program"; slug: string; week: number; day: number }
	| { kind: "workout"; id: string }
	| { kind: "draft" }
	| { kind: "library"; slug: string };

export type SessionSourceKind = SessionSource["kind"];

export interface SessionItem {
	/** Unique within the session; set logs and player inputs key off it. */
	id: string;
	/** Block label, e.g. "A", "C1", "W". */
	block: string;
	name: string;
	/** Present only when the movement exists in the exercise library. */
	exerciseSlug?: string;
	dose: Dose;
}

export interface SessionBlock {
	label: string;
	items: SessionItem[];
}

/** The one shape the player runs, whatever the source. */
export interface Session {
	id: string;
	title: string;
	subtitle: string;
	source: SessionSource;
	estMinutes: number;
	blocks: SessionBlock[];
}
