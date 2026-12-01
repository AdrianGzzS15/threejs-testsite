import {
	phaseSwatch,
	programDetailCopy,
	type ProgramWithDetail,
} from "@/lib/data/programDetails";
import { hasPlanRules, phaseOf , buildWeek} from "@/lib/programs/plan";
import { cx } from "class-variance-authority";
import { WeekSelector } from "./WeekSelector";
import { DayList } from "./DayList";
import { SessionPanel } from "./SessionPanel";

const copy = programDetailCopy.plan;

export function Plan({
	detail,
	week,
	day,
}: {
	detail: ProgramWithDetail;
	week: number;
	day: number;
}) {
	if (!hasPlanRules(detail)) {
		return (
			<section aria-label="Training plan" className="page-container py-24">
				<p className="text-ink-500">{copy.rulesComingSoon}</p>
			</section>
		);
	}

	const phase = phaseOf(detail, week);
	const days = buildWeek(detail, week);

	return (
		<section
			aria-labelledby="plan-title"
			className="page-container flex flex-col gap-10 pb-24 pt-[120px]"
		>
			<div className="flex flex-wrap items-end justify-between gap-8">
				<div className="flex flex-col gap-4">
					<p className="font-mono text-[13px] tracking-[0.12em] text-ink-500">
						{copy.eyebrow}
					</p>
					<h2
						id="plan-title"
						className="font-display text-[clamp(44px,5.5vw,80px)] font-extrabold leading-[0.95] tracking-[-0.045em]"
					>
						{copy.title[0]}
						<br />
						{copy.title[1]}
					</h2>
				</div>

				<ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-600">
					{copy.legend.map((item) => (
						<li key={item.phase} className="flex items-center gap-2">
							<span
								aria-hidden
								className={cx("size-3 shrink-0", phaseSwatch[item.phase])}
							/>
							{item.label}
						</li>
					))}
				</ul>
			</div>

			<WeekSelector
				label={copy.weekGroupLabel}
				volume={detail.volume}
				phases={detail.phases}
				week={week}
			/>

			<p aria-live="polite" className="text-[15px] text-ink-500">
				{copy.summaryLead}{" "}
				<strong className="font-semibold text-ink-950">
					Week {week} · {phase}
				</strong>{" "}
				— {detail.phaseNotes[phase]}
			</p>
			<div className="flex flex-wrap items-start gap-8">
				<DayList week={week} days={days} day={day} />
				
				<SessionPanel slug={detail.slug} week={week} day={day} plan={days[day]} phase={phase} key={`${week}-${day}`} />

			</div>
		</section>
	);
}
