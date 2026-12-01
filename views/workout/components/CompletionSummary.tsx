"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { useCountUp } from "@/hooks/useCountUp";
import { getProgramDetail } from "@/lib/data/programDetails";
import { nextProgramSession, summarize } from "@/lib/player/summary";
import { formatClock, formatRecord, formatVolume } from "@/lib/progress/format";
import type { PersonalRecord } from "@/lib/progress/selectors";
import { backHref, playerHref } from "@/lib/sessions/params";
import type { SessionLog } from "@/lib/types/log";

interface CompletionSummaryProps {
	log: SessionLog;
	name: string | undefined;
	records: PersonalRecord[];
	onNotes: (notes: string) => void;
}

function backLabel(log: SessionLog): string {
	const { source } = log;
	if (source.kind === "program") return `Back to ${getProgramDetail(source.slug)?.name ?? "program"}`;
	return source.kind === "library" ? "Back to session" : "Back to My workouts";
}

/** §L: counts 0 → value over 800 ms; reduced motion shows the value straight away. */
function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
	return <>{format(useCountUp(value))}</>;
}

const oneDecimal = (n: number) => String(Math.round(n * 10) / 10);

/** §H.4. */
export function CompletionSummary({ log, name, records, onNotes }: CompletionSummaryProps) {
	const stats = summarize(log);
	const next = nextProgramSession(log.source);
	const tiles: [string, number | null, (n: number) => string][] = [
		["Duration", stats.activeSec, formatClock],
		["Sets", stats.sets, (n) => String(Math.round(n))],
		["Volume", stats.volumeKg, formatVolume],
		["Avg RPE", stats.avgRpe, oneDecimal],
	];

	return (
		<section aria-labelledby="summary-title" className="page-container flex flex-col gap-10 pb-24 pt-24">
			<div className="flex flex-col gap-4">
				<p className="eyebrow text-ink-400">Session complete</p>
				<h1 id="summary-title" className="font-display text-[clamp(48px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]">
					Nice work, {name?.trim() || "athlete"}.
				</h1>
			</div>

			<dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
				{tiles.map(([label, value, format]) => (
					<div key={label} className="flex flex-col-reverse gap-2 rounded-2xl bg-ink-900 p-5">
						<dt className="font-mono text-xs uppercase text-ink-400">{label}</dt>
						<dd className="font-display text-4xl font-extrabold tabular-nums">
							{value === null ? "—" : <CountUp value={value} format={format} />}
						</dd>
					</div>
				))}
			</dl>

			{records.length > 0 && (
				<section aria-labelledby="new-prs" className="flex flex-col gap-3">
					<h2 id="new-prs" className="eyebrow text-ink-400">New personal records</h2>
					<ul className="flex flex-col">
						{records.map((pr) => (
							<li key={pr.key} className="flex flex-wrap items-center gap-4 border-t border-ink-800 py-4">
								<span className="font-display text-xl font-bold">{pr.label}</span>
								<span className="font-mono text-ink-300">{formatRecord(pr)}</span>
								<Badge tone="dark">New PR</Badge>
							</li>
						))}
					</ul>
				</section>
			)}

			<label className="flex max-w-[720px] flex-col gap-2">
				<span className="text-sm text-ink-400">Notes (optional)</span>
				<textarea
					rows={3}
					defaultValue={log.notes}
					// Saved on blur so typing doesn't rewrite the whole log list on every key.
					onBlur={(e) => onNotes(e.target.value)}
					className="rounded-xl border border-ink-500 bg-ink-900 p-4"
				/>
			</label>

			<div className="flex flex-wrap gap-4">
				<ButtonLink href="/progress" tone="dark" size="lg">
					See my progress
				</ButtonLink>
				<ButtonLink href={backHref(log.source)} intent="secondary" tone="dark" size="lg">
					{backLabel(log)}
				</ButtonLink>
			</div>
			{next && (
				<p className="text-ink-400">
					Up next:{" "}
					<Link href={playerHref(next.source)} className="font-semibold text-white underline underline-offset-4">
						{next.title}
					</Link>
				</p>
			)}
		</section>
	);
}
