import { Badge } from "@/components/ui/Badge";
import { formatChange, formatRecord } from "@/lib/progress/format";
import type { PersonalRecord } from "@/lib/progress/selectors";

const date = (iso: string) => new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric" });

export function RecordsTable({ records }: { records: PersonalRecord[] }) {
	return (
		<section aria-labelledby="records-title" className="flex flex-col gap-5">
			<h2 id="records-title" className="font-display text-[32px] font-bold tracking-[-0.025em]">
				Personal records
			</h2>
			{records.length === 0 ? (
				<p className="text-ink-500">Log a squat, deadlift, bench, pull-up or 5 km run to see records here.</p>
			) : (
				<div tabIndex={0} role="region" aria-label="Personal records table" className="overflow-x-auto">
					<table className="w-full min-w-[480px] border-collapse text-left">
						<thead>
							<tr className="border-b border-ink-950">
								{["LIFT", "BEST", "CHANGE", "DATE"].map((h) => (
									<th key={h} scope="col" className="pb-3 pr-4 font-mono text-xs font-medium text-ink-500">
										{h}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{records.map((pr) => (
								<tr key={pr.key} className="border-b border-ink-200">
									<th scope="row" className="py-4 pr-4 font-semibold">
										<span className="flex flex-wrap items-center gap-2">
											{pr.label}
											{pr.isNew && <Badge>New PR</Badge>}
										</span>
									</th>
									<td className="py-4 pr-4 font-mono text-[15px]">{formatRecord(pr)}</td>
									<td className="py-4 pr-4 font-mono text-[15px]">{formatChange(pr)}</td>
									<td className="py-4 pr-4 font-mono text-[13px] text-ink-500">{date(pr.date)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</section>
	);
}
