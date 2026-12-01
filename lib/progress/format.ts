import type { PersonalRecord, ProgressRange } from "./selectors";
import { rangeLabel } from "./selectors";

/** The typographic minus, per §G delta copy. */
const MINUS = "−";

const trim = (n: number) => (Math.round(n * 10) / 10).toString();

/** "820 kg", "12.6k kg", "1.2M kg". */
export function formatVolume(kg: number): string {
	const abs = Math.abs(kg);
	const sign = kg < 0 ? MINUS : "";
	if (abs >= 1_000_000) return `${sign}${trim(abs / 1_000_000)}M kg`;
	if (abs >= 1000) return `${sign}${trim(abs / 1000)}k kg`;
	return `${sign}${Math.round(abs)} kg`;
}

/** "+9", "−2", "0". */
export function formatSigned(n: number): string {
	if (n > 0) return `+${n}`;
	if (n < 0) return `${MINUS}${Math.abs(n)}`;
	return "0";
}

/** "+9 vs prior 12 wk", "−2 min vs prior 12 wk". */
export function formatDelta(delta: number, range: ProgressRange, unit = ""): string {
	return `${formatSigned(delta)}${unit ? ` ${unit}` : ""} vs prior ${rangeLabel[range]}`;
}

/** "23:41", or "1:02:05" from an hour. */
export function formatClock(totalSec: number): string {
	const s = Math.round(Math.abs(totalSec));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = String(s % 60).padStart(2, "0");
	return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** "125 kg × 3", "BW + 15 kg × 4", "23:41". */
export function formatRecord(pr: PersonalRecord): string {
	if (pr.kind === "run") return formatClock(pr.seconds ?? 0);
	const weight = pr.bodyweight ? `BW + ${pr.weightKg} kg` : `${pr.weightKg} kg`;
	return `${weight} × ${pr.reps}`;
}

/** "+10 kg", "−1:12", or "—" when there's nothing to compare with. */
export function formatChange(pr: PersonalRecord): string {
	if (pr.change === undefined || pr.change === 0) return "—";
	if (pr.kind === "run") return `${pr.change < 0 ? MINUS : "+"}${formatClock(pr.change)}`;
	return `${formatSigned(pr.change)} kg`;
}
