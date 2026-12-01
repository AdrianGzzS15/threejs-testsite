import type { ExerciseImage } from "./exercise";

/** A row as written in the content data; the resolver parses it into a `SessionItem`. */
export interface LibrarySessionRow {
	block: string;
	name: string;
	dose: string;
	rest: string;
}

export interface LibrarySession {
	slug: string;
	title: string;
	/** Display label, e.g. "WORKOUT". */
	kind: string;
	minutes: number;
	level: string;
	equipment: string;
	/** Coach slug. */
	coach?: string;
	summary: string;
	blocks: LibrarySessionRow[];
	image: ExerciseImage;
}

export interface GuideSection {
	heading: string;
	body: string[];
}

export interface Guide {
	slug: string;
	title: string;
	/** Coach slug. */
	author: string;
	readMin: number;
	dek: string;
	sections: GuideSection[];
	/** Guide or program slugs. */
	related: string[];
}

export interface Coach {
	slug: string;
	name: string;
	focus: string;
	bio: string;
	specialties: string[];
	quote: string;
	/** Slugs. */
	programs: string[];
	sessions: string[];
	guides: string[];
	portrait: ExerciseImage;
}
