import { ButtonLink } from "@/components/ui/Button";
import type { EnrollmentStatus } from "@/lib/progress/selectors";
import { playerHref } from "@/lib/sessions/params";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ProgramStatus({ status }: { status: EnrollmentStatus | null }) {
	return (
		<section aria-labelledby="program-status" className="flex flex-col gap-5 rounded-[28px] bg-ink-950 p-8 text-white" data-theme="dark">
			<p className="eyebrow text-ink-400">Current program</p>
			{!status ? (
				<>
					<h2 id="program-status" className="font-display text-[32px] font-bold leading-tight tracking-[-0.025em]">
						You&apos;re not on a program yet.
					</h2>
					<div className="flex flex-wrap gap-3">
						<ButtonLink href="/start" tone="dark" size="form">
							Find your program
						</ButtonLink>
						<ButtonLink href="/programs" intent="secondary" tone="dark" size="form">
							Browse programs
						</ButtonLink>
					</div>
				</>
			) : (
				<>
					<h2 id="program-status" className="font-display text-[32px] font-bold leading-tight tracking-[-0.025em]">
						{status.program.name}
					</h2>
					<p className="font-mono text-sm text-ink-300">
						{status.finished ? "PROGRAM COMPLETE" : `WEEK ${status.week} OF ${status.program.phases.length}`}
					</p>
					{status.next ? (
						<div className="flex flex-wrap items-center gap-4">
							<ButtonLink href={playerHref(status.next.source)} tone="dark" size="form" leadingIcon="play">
								Start session
							</ButtonLink>
							<p className="text-ink-300">
								Next: {status.next.title} · Week {status.next.week} · {DAYS[status.next.day]}
							</p>
						</div>
					) : (
						<ButtonLink href={`/programs/${status.program.slug}`} intent="secondary" tone="dark" size="form" className="self-start">
							View program
						</ButtonLink>
					)}
				</>
			)}
		</section>
	);
}
