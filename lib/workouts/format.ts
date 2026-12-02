import type { Dose } from "@/lib/types/exercise";

/** Display text for a dose, e.g. "3 × 8 / side · 60 s rest" or "4 × 40 m · 60 s rest". */
export function formatDose(dose: Dose): string {
	let work = `${dose.reps ?? 0}`;
	if (dose.seconds !== undefined) work = `${dose.seconds} s`;
	else if (dose.meters !== undefined) work = `${dose.meters} m`;

	const parts = [
		`${dose.sets} × ${work}${dose.perSide ? " / side" : ""}`,
		dose.restSec > 0 ? `${dose.restSec} s rest` : "no rest",
	];
	if (dose.note) parts.push(dose.note);
	return parts.join(" · ");
}

export type WorkKey = "reps" | "seconds" | "meters";

/** Which field a dose measures its work in. */
export function workKey(dose: Dose): WorkKey {
	if (dose.seconds !== undefined) return "seconds";
	if (dose.meters !== undefined) return "meters";
	return "reps";
}
