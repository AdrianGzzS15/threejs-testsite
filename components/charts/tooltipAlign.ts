/**
 * Where a bar's tooltip anchors so it never pokes past the chart edge on phones:
 * left-aligned on the first bars, right-aligned on the last, centred in between.
 */
export function tooltipAlign(index: number, count: number): string {
	if (index < count / 4) return "left-0";
	if (index >= count - count / 4) return "right-0";
	return "left-1/2 -translate-x-1/2";
}
