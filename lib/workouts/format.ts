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
