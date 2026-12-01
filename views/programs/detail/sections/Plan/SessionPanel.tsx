import { ButtonLink } from "@/components/ui/Button";
import {
	programDetailCopy,
	type DayPlan,
	type Phase,
} from "@/lib/data/programDetails";
import { sessionIntent, sessionRows } from "@/lib/programs/plan";
import { playerHref } from "@/lib/sessions/params";

const copy = programDetailCopy.plan;

interface SessionPanelProps {
	slug: string;
	week: number;
	/** 0 = Monday. */
	day: number;
	plan: DayPlan;
	phase: Phase;
}

export function SessionPanel({ slug, week, day, plan, phase }: SessionPanelProps) {
	const rows = sessionRows(plan.session, phase);

	return (
		<article
			aria-labelledby="session-title"
			className="session-enter flex min-w-0 flex-[999_1_560px] flex-col gap-6 rounded-[28px] bg-ink-50 p-8"
		>
			<div className="flex flex-col items-start gap-4">
				<p className="font-mono text-xs text-ink-500">
					WEEK {week} · {plan.day} · {plan.duration}
				</p>
				<h3
					id="session-title"
					className="font-display text-[44px] font-extrabold leading-none tracking-[-0.04em]"
				>
					{plan.session}
				</h3>
				<p className="max-w-[52ch] text-[15px] text-ink-500">
					{sessionIntent(plan.session)}
				</p>
				{plan.session !== "Rest" && (
					<ButtonLink href={playerHref({ kind: "program", slug, week, day })} tone="light" size="sm" leadingIcon="play">
						{copy.previewLabel}
					</ButtonLink>
				)}
			</div>

			{/* tabIndex lets keyboard users scroll this box when the table overflows. */}
			<div
				tabIndex={0}
				role="region"
				aria-label={`${plan.session} exercises`}
				className="overflow-x-auto"
			>
				<table className="w-full min-w-[520px] border-collapse text-left">
					<thead>
						<tr className="border-b border-ink-950">
							{copy.tableHeaders.map((header) => (
								<th
									key={header}
									scope="col"
									className="pb-3 pr-4 font-mono text-xs font-medium text-ink-500"
								>
									{header}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr key={row.block} className="border-b border-ink-200">
								<td className="py-4 pr-4">{row.block}</td>
								<th scope="row" className="py-4 pr-4 font-semibold">{row.movement}</th>
								<td className="py-4 pr-4 font-mono text-[13px]">{row.dose}</td>
								<td className="py-4 pr-4 font-mono text-[13px]">{row.rest}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</article>
	);
}
