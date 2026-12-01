import { cx } from "class-variance-authority";
import type { HeatCell, HeatLevel } from "@/lib/progress/selectors";

const LEVELS: { level: HeatLevel; label: string; className: string }[] = [
	{ level: 0, label: "Rest", className: "bg-ink-100" },
	{ level: 1, label: "Mobility · easy", className: "bg-ink-300" },
	{ level: 2, label: "Full session", className: "bg-ink-950" },
];
const ROWS = ["M", "T", "W", "T", "F", "S", "S"];

/** §G.3. Always the last 84 days: 12 Monday-first columns × 7 rows, filled column by column. */
export function ConsistencyHeatmap({ cells }: { cells: HeatCell[] }) {
	const past = cells.filter((c) => !c.future);
	const trained = past.filter((c) => c.level > 0).length;
	const full = past.filter((c) => c.level === 2).length;

	return (
		<section aria-labelledby="heatmap-title" className="flex h-full flex-col gap-6 rounded-[28px] border border-ink-150 bg-white p-6 sm:p-8">
			<div className="flex flex-col gap-1">
				<h2 id="heatmap-title" className="font-display text-[28px] font-bold tracking-[-0.025em]">
					Consistency
				</h2>
				<p className="text-[15px] text-ink-500">Last 12 weeks</p>
			</div>

			<div className="flex gap-2">
				<ol aria-hidden="true" className="grid grid-rows-7 gap-1 font-mono text-[11px] text-ink-500">
					{ROWS.map((d, i) => (
						<li key={i} className="flex items-center">{d}</li>
					))}
				</ol>
				<div
					role="img"
					aria-label={`Training days over the last 12 weeks: ${trained} of ${past.length} days trained, ${full} of them full sessions.`}
					className="grid flex-1 grid-flow-col grid-cols-12 grid-rows-7 gap-1"
				>
					{cells.map((cell) => {
						const level = LEVELS[cell.level];
						return (
							<span
								key={cell.date}
								title={cell.future ? cell.date : `${cell.date} · ${level.label}`}
								className={cx("aspect-square rounded-[4px]", cell.future ? "border border-ink-100" : level.className)}
							/>
						);
					})}
				</div>
			</div>

			<ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-600">
				{LEVELS.map((l) => (
					<li key={l.level} className="flex items-center gap-2">
						<span aria-hidden="true" className={cx("size-3 rounded-[3px]", l.className)} />
						{l.label}
					</li>
				))}
			</ul>
		</section>
	);
}
