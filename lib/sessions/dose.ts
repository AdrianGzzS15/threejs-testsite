import type { Dose } from "@/lib/types/exercise";

/**
 * Appendix E. Plan data writes "4 x 4-6" and library data writes "4 × 4–6",
 * so both multiplication signs and both dashes are accepted.
 */
const X = String.raw`\s*[x×]\s*`;
const DASH = String.raw`\s*[-–]\s*`;

const patterns: { re: RegExp; build: (m: RegExpMatchArray) => Partial<Dose> }[] = [
	// N × A–B (reps range): reps = A, note keeps the range.
	{
		re: new RegExp(String.raw`^(\d+)${X}(\d+)${DASH}(\d+)\b(?!\s*(?:min|s|m)\b)`, "i"),
		build: (m) => ({ sets: +m[1], reps: +m[2], note: `${m[2]}–${m[3]}` }),
	},
	// N × X min
	{
		re: new RegExp(String.raw`^(\d+)${X}(\d+)\s*min\b`, "i"),
		build: (m) => ({ sets: +m[1], seconds: +m[2] * 60 }),
	},
	// N × Xs / N × X s
	{
		re: new RegExp(String.raw`^(\d+)${X}(\d+)\s*s\b`, "i"),
		build: (m) => ({ sets: +m[1], seconds: +m[2] }),
	},
	// N × X m
	{
		re: new RegExp(String.raw`^(\d+)${X}(\d+)\s*m\b`, "i"),
		build: (m) => ({ sets: +m[1], meters: +m[2] }),
	},
	// N × R
	{
		re: new RegExp(String.raw`^(\d+)${X}(\d+)\b`, "i"),
		build: (m) => ({ sets: +m[1], reps: +m[2] }),
	},
	// X min (one timed set)
	{
		re: /^(\d+)\s*min\b/i,
		build: (m) => ({ sets: 1, seconds: +m[1] * 60 }),
	},
];

/** Turns a display dose such as "3 × 8 / side" or "5 × 4 · RPE 8" into a structured `Dose`. */
export function parseDose(dose: string, rest: string): Dose {
	const restSec = parseRest(rest);
	const [head, ...tail] = dose.split("·").map((part) => part.trim());
	const emom = /\bEMOM\b/i.test(dose);
	const load = tail.filter((part) => !/^EMOM$/i.test(part)).join(" · ") || undefined;
	const main = head.replace(/\bEMOM\b/i, "").trim();

	for (const { re, build } of patterns) {
		const match = main.match(re);
		if (!match) continue;
		const parsed = build(match);
		const perSide = /\/\s*side\b/i.test(main);
		// Whatever follows the match ("@ hard but even", ", easy") is kept as a note.
		const leftover = main
			.slice(match[0].length)
			.replace(/\/\s*side\b/i, "")
			.replace(/^[\s,]+/, "")
			.trim();
		const notes = [parsed.note, leftover, emom ? "EMOM" : ""].filter(Boolean);

		const result: Dose = { sets: parsed.sets ?? 1, restSec };
		if (parsed.reps !== undefined) result.reps = parsed.reps;
		if (parsed.seconds !== undefined) result.seconds = parsed.seconds;
		if (parsed.meters !== undefined) result.meters = parsed.meters;
		if (perSide) result.perSide = true;
		if (notes.length) result.note = notes.join(" · ");
		if (load) result.load = load;
		return result;
	}

	return { sets: 1, seconds: 0, restSec, note: dose };
}

/** "2–3 min" → 150, "90 s" → 90, "Full" → 180, "—" → 0. Unknown text means no rest. */
export function parseRest(rest: string): number {
	const text = rest.trim().toLowerCase();
	if (text === "full") return 180;
	const range = text.match(new RegExp(String.raw`^(\d+)${DASH}(\d+)\s*min\b`));
	if (range) return ((+range[1] + +range[2]) / 2) * 60;
	const minutes = text.match(/^(\d+)\s*min\b/);
	if (minutes) return +minutes[1] * 60;
	const seconds = text.match(/^(\d+)\s*s\b/);
	if (seconds) return +seconds[1];
	return 0;
}
