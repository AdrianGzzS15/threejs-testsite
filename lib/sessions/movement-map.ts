/** Appendix E. Keys are lowercase; anything not listed stays a name-only item. */
const MOVEMENT_MAP: Record<string, string> = {
	"barbell back squat": "barbell-back-squat",
	"romanian deadlift": "romanian-deadlift",
	"bulgarian split squat": "bulgarian-split-squat",
	"dead bug": "dead-bug",
	"weighted pull-up": "pull-up",
	"landmine press": "landmine-press",
	"farmer's carry": "farmers-carry",
	"box jump": "box-jump",
	"kettlebell swing": "kettlebell-swing",
	"pallof press": "pallof-press",
	"hip 90/90 switch": "hip-90-90-switch",
	"thoracic open book": "thoracic-open-book",
};

/** Case-insensitive, and tolerant of a curly apostrophe in "Farmer’s carry". */
export function exerciseSlugFor(movement: string): string | undefined {
	const key = movement.trim().toLowerCase().replace(/’/g, "'");
	return MOVEMENT_MAP[key];
}

export const mappedSlugs: readonly string[] = Object.values(MOVEMENT_MAP);
