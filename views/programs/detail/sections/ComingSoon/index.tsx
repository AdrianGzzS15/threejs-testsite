import { ButtonLink } from "@/components/ui/Button";
import { programDetailCopy } from "@/lib/data/programDetails";
import type { Program } from "@/lib/data/programs";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

const copy = programDetailCopy.comingSoon;

/** Stands in for the full page until a program has detail data. */
export function ComingSoon({ program }: { program: Program }) {
	return (
		<>
			<section
				data-theme="dark"
				aria-labelledby="program-title"
				className="bg-ink-950 text-white"
			>
				<div className="page-container flex flex-col gap-8 py-8">
					<Breadcrumb
						items={[
							{ label: "Programs", href: "/programs" },
							{
								label: program.discipline,
								href: `/programs?discipline=${program.discipline.toLowerCase()}`,
							},
							{ label: program.name },
						]}
					/>
					<h1
						id="program-title"
						className="break-words font-display text-[clamp(52px,9vw,144px)] font-extrabold leading-[0.86] tracking-[-0.055em]"
					>
						{program.name}
					</h1>
					<p className="max-w-[48ch] pb-8 text-[19px] leading-[1.55] text-ink-300">
						{program.description}
					</p>
				</div>
			</section>

			<section aria-labelledby="coming-soon-title" className="page-container py-24">
				<div className="flex flex-col items-start gap-6 rounded-[24px] border border-dashed border-ink-300 p-10">
					<h2
						id="coming-soon-title"
						className="font-display text-[32px] font-bold leading-tight tracking-[-0.03em]"
					>
						{copy.title}
					</h2>
					<ButtonLink href="/programs" tone="light" size="sm">
						{copy.action}
					</ButtonLink>
				</div>
			</section>
		</>
	);
}
