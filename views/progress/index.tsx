"use client";

import { cx } from "class-variance-authority";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ChipLink } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLogs } from "@/hooks/useLogs";
import { useNow } from "@/hooks/useNow";
import { useProfile } from "@/hooks/useProfile";
import { isDemoLog } from "@/lib/progress/demo";
import {
	type ProgressRange,
	RANGES,
	currentEnrollment,
	heatmap84,
	kpis,
	personalRecords,
	weeklyVolume,
} from "@/lib/progress/selectors";
import { CheckInForm } from "./components/CheckInForm";
import { ConsistencyHeatmap } from "./components/ConsistencyHeatmap";
import { KpiTiles } from "./components/KpiTiles";
import { ProgramStatus } from "./components/ProgramStatus";
import { RecordsTable } from "./components/RecordsTable";
import { VolumeChart } from "./components/VolumeChart";

const RANGE_LABELS: Record<ProgressRange, string> = { "4w": "4 weeks", "12w": "12 weeks", "1y": "1 year" };

export default function ProgressView({ range }: { range: ProgressRange }) {
	const { logs, ready: logsReady, loadDemo, clearDemo } = useLogs();
	const { profile, ready: profileReady } = useProfile();
	// A minute is plenty: it only moves "today" for the streak and heatmap.
	const now = useNow(60_000);
	const ready = logsReady && profileReady;
	const hasLogs = logs.length > 0;

	return (
		<>
			<section aria-labelledby="progress-title" className="page-container flex flex-col gap-8 pb-12 pt-24">
				<p className="eyebrow text-ink-500">My Progress</p>
				<div className="flex flex-wrap items-end justify-between gap-6">
					<h1
						id="progress-title"
						className="font-display text-[clamp(48px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]"
					>
						Every rep, counted.
					</h1>
					<nav aria-label="Time range">
						<ul className="flex flex-wrap gap-2">
							{RANGES.map((r) => (
								<li key={r}>
									<ChipLink href={`/progress?range=${r}`} scroll={false} active={r === range}>
										{RANGE_LABELS[r]}
									</ChipLink>
								</li>
							))}
						</ul>
					</nav>
				</div>
			</section>

			{/* Logs live in localStorage, so nothing below can render until the providers hydrate. */}
			<div className={cx("page-container flex flex-col gap-8 pb-24", !ready && "invisible min-h-[60vh]")}>
				{ready && !hasLogs && (
					<EmptyState title="No sessions logged yet.">
						<div className="flex flex-wrap gap-3">
							<ButtonLink href="/programs" size="form">
								Browse programs
							</ButtonLink>
							<Button intent="secondary" size="form" onClick={loadDemo}>
								Load demo data
							</Button>
						</div>
					</EmptyState>
				)}

				{ready && hasLogs && (
					<>
						<KpiTiles kpis={kpis(logs, range, now)} range={range} />
						<div className="flex flex-wrap gap-8">
							<div className="min-w-0 flex-[999_1_640px]">
								<VolumeChart bars={weeklyVolume(logs, range, now)} range={range} />
							</div>
							<div className="min-w-0 flex-[1_1_320px]">
								<ConsistencyHeatmap cells={heatmap84(logs, now)} />
							</div>
						</div>
					</>
				)}

				{ready && (
					<div className="flex flex-wrap items-start gap-8">
						<div className="flex min-w-0 flex-[999_1_640px] flex-col gap-8">
							<ProgramStatus status={currentEnrollment(profile, now, logs)} />
							{hasLogs && <RecordsTable records={personalRecords(logs, now)} />}
						</div>
						<div className="min-w-0 flex-[1_1_320px]">
							<CheckInForm />
						</div>
					</div>
				)}

				{ready && logs.some(isDemoLog) && (
					<div className="border-t border-ink-150 pt-6">
						<Button intent="ghost" size="sm" onClick={clearDemo}>
							Clear demo data
						</Button>
					</div>
				)}
			</div>
		</>
	);
}
