/** Steps that divide into four "round" gridlines (25% each). */
const STEPS = [1, 2, 2.5, 4, 5, 10];

/** The axis top for `value`: four equal, round steps that clear it. 13,950 → 16,000. */
export function niceMax(value: number): number {
	if (value <= 0) return 4;
	const quarter = value / 4;
	const magnitude = 10 ** Math.floor(Math.log10(quarter));
	const step = STEPS.find((s) => s * magnitude >= quarter)! * magnitude;
	return step * 4;
}

/** "16k", "4k", "500". */
export function formatAxis(value: number): string {
	return value >= 1000 ? `${Math.round((value / 1000) * 10) / 10}k` : String(Math.round(value));
}
