import { formatDelta, formatSigned, formatVolume } from "@/lib/progress/format";
import { type Kpis, type ProgressRange, rangeLabel } from "@/lib/progress/selectors";

export function KpiTiles({ kpis, range }: { kpis: Kpis; range: ProgressRange }) {
	const { sessions, volumeKg, streak, avgSessionMin } = kpis;
	const volumeDelta = `${volumeKg.delta > 0 ? "+" : ""}${formatVolume(volumeKg.delta)} vs prior ${rangeLabel[range]}`;
	const tiles = [
		{ label: "Sessions", value: String(sessions.value), note: formatDelta(sessions.delta, range) },
		{ label: "Volume", value: formatVolume(volumeKg.value), note: volumeKg.delta === 0 ? formatSigned(0) : volumeDelta },
		{ label: "Streak", value: `${streak.current} days`, note: `Best: ${streak.best} days` },
		{ label: "Avg session", value: `${avgSessionMin.value} min`, note: formatDelta(avgSessionMin.delta, range, "min") },
	];

	return (
		<dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
			{/* §L: staggered rise once per page view. The tiles stay mounted across range changes, so it doesn't replay. */}
			{tiles.map((tile, i) => (
				<div
					key={tile.label}
					className="rise-in flex flex-col gap-3 rounded-[24px] bg-ink-50 p-6"
					style={{ "--stagger-index": i } as React.CSSProperties}
				>
					<dt className="font-mono text-xs uppercase tracking-[0.1em] text-ink-500">{tile.label}</dt>
					<dd className="flex flex-col gap-2">
						<span className="font-display text-[clamp(32px,3.5vw,48px)] font-extrabold leading-none tracking-[-0.03em]">
							{tile.value}
						</span>
						<span className="font-mono text-[13px] text-ink-500">{tile.note}</span>
					</dd>
				</div>
			))}
		</dl>
	);
}
