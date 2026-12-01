import { cx } from "class-variance-authority";
import { tooltipAlign } from "@/components/charts/tooltipAlign";
import { formatAxis, niceMax } from "@/lib/progress/chart";
import type { ProgressRange, VolumeBar } from "@/lib/progress/selectors";

const SUBTITLE: Record<ProgressRange, string> = {
	"4w": "kg lifted per week · last 4 weeks",
	"12w": "kg lifted per week · last 12 weeks",
	"1y": "avg kg lifted per week · last 12 months",
};
const TICKS = [1, 0.75, 0.5, 0.25];
const kg = (n: number) => `${Math.round(n).toLocaleString("en")} kg`;
/** "W3" reads as "Week 3"; month labels stay as they are. */
const longLabel = (label: string) => label.replace(/^W(\d+)$/, "Week $1");

/** §G.3. Single series, one axis; deload weeks are the black bars. */
export function VolumeChart({ bars, range }: { bars: VolumeBar[]; range: ProgressRange }) {
	const max = niceMax(Math.max(0, ...bars.map((b) => b.volume)));
	const pct = (v: number) => (v / max) * 100;

	return (
		<figure aria-labelledby="volume-title" className="flex flex-col gap-6 rounded-[28px] border border-ink-150 bg-white p-6 sm:p-8">
			<div className="flex flex-col gap-1">
				<h2 id="volume-title" className="font-display text-[28px] font-bold tracking-[-0.025em]">
					Training volume
				</h2>
				<p className="text-[15px] text-ink-500">{SUBTITLE[range]}</p>
			</div>

			<div className="grid grid-cols-[40px_1fr] gap-x-2">
				<div aria-hidden="true" className="relative h-[280px] font-mono text-[11px] text-ink-500">
					{TICKS.map((t) => (
						<span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - t * 100}%` }}>
							{formatAxis(max * t)}
						</span>
					))}
					<span className="absolute bottom-0 right-0 translate-y-1/2">0</span>
				</div>

				<div className="relative h-[280px] border-b border-ink-950">
					{TICKS.map((t) => (
						<span key={t} aria-hidden="true" className="absolute inset-x-0 border-t border-ink-100" style={{ top: `${100 - t * 100}%` }} />
					))}
					<div className="relative flex h-full items-end gap-[2px]">
						{bars.map((bar, i) => (
							// The whole column is the hit target, so short bars are as easy to hover as tall ones.
							// Keyed by position, not week: a range change keeps the bars mounted, so heights transition instead of regrowing.
							<div
								key={i}
								tabIndex={0}
								role="img"
								aria-label={`${longLabel(bar.label)} · ${kg(bar.volume)}${bar.deload ? " · deload" : ""}`}
								className="group relative flex h-full flex-1 items-end justify-center focus-visible:outline-offset-0"
							>
								<span
									// §L: grows from 0 on mount (480 ms, 30 ms stagger); later height changes transition at 200 ms.
									className={cx("bar-grow block w-[70%] max-w-7 rounded-t-[4px]", bar.deload ? "bg-ink-950" : "bg-ink-400")}
									style={{ height: `${pct(bar.volume)}%`, "--stagger-index": i } as React.CSSProperties}
								/>
								<span
									aria-hidden="true"
									className={cx("pointer-events-none absolute z-10 whitespace-nowrap rounded-[10px] bg-ink-950 px-2.5 py-2 text-xs text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100", tooltipAlign(i, bars.length))}
									style={{ bottom: `calc(${pct(bar.volume)}% + 10px)` }}
								>
									{longLabel(bar.label)} · {kg(bar.volume)}
								</span>
							</div>
						))}
					</div>
				</div>

				<span />
				<ol aria-hidden="true" className="mt-2 flex gap-[2px] font-mono text-[11px] text-ink-500">
					{bars.map((bar, i) => (
						<li key={bar.start} className={cx("flex-1 text-center", i % 2 === 1 && "max-sm:invisible")}>
							{bar.label}
						</li>
					))}
				</ol>
			</div>

			<figcaption className="text-[13px] text-ink-500">
				Black bar = deload week. Hover or focus a bar for the exact value.
			</figcaption>

			<details className="text-[15px]">
				<summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold">View as table</summary>
				<table className="mt-2 w-full border-collapse text-left">
					<thead>
						<tr className="border-b border-ink-950">
							<th scope="col" className="py-2 font-mono text-xs font-medium text-ink-500">{range === "1y" ? "MONTH" : "WEEK"}</th>
							<th scope="col" className="py-2 text-right font-mono text-xs font-medium text-ink-500">VOLUME</th>
						</tr>
					</thead>
					<tbody>
						{bars.map((bar) => (
							<tr key={bar.start} className="border-b border-ink-200">
								<th scope="row" className="py-2 font-medium">
									{longLabel(bar.label)}
									{bar.deload && " (deload)"}
								</th>
								<td className="py-2 text-right font-mono">{kg(bar.volume)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</details>
		</figure>
	);
}
