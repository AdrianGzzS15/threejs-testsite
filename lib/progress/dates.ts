/**
 * Calendar helpers in the viewer's local time, so "today" and "this week"
 * match what the person sees on their own clock. Weeks start on Monday.
 */
const DAY_MS = 86_400_000;

export function startOfDay(ms: number): number {
	const d = new Date(ms);
	return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Adds calendar days; safe across daylight-saving changes, unlike `+ n * DAY_MS`. */
export function addDays(ms: number, days: number): number {
	const d = new Date(ms);
	return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, d.getHours(), d.getMinutes()).getTime();
}

/** 0 = Monday … 6 = Sunday, matching the plan's day index. */
export function weekdayIndex(ms: number): number {
	return (new Date(ms).getDay() + 6) % 7;
}

export function startOfWeek(ms: number): number {
	const day = startOfDay(ms);
	return addDays(day, -weekdayIndex(day));
}

export function startOfMonth(ms: number): number {
	const d = new Date(ms);
	return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export function addMonths(ms: number, months: number): number {
	const d = new Date(ms);
	return new Date(d.getFullYear(), d.getMonth() + months, 1).getTime();
}

/** Whole calendar days from `a` to `b` (rounded, so DST hours don't matter). */
export function daysBetween(a: number, b: number): number {
	return Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS);
}

/** Local "YYYY-MM-DD". */
export function dayKey(ms: number): string {
	const d = new Date(ms);
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parses a "YYYY-MM-DD" key as local midnight. */
export function fromDayKey(key: string): number {
	const [y, m, d] = key.split("-").map(Number);
	return new Date(y, m - 1, d).getTime();
}
