import type { Exercise } from "@/lib/types/exercise";
import { getProgram } from "@/lib/data/programs";
import Link from "next/link";

export function UsedIn({ exercise }: { exercise: Exercise }) {
	const programs = exercise.usedIn.flatMap((slug) => getProgram(slug) ?? []);

	if (programs.length === 0) return null;

	return (
		<section
			aria-labelledby="usedin-title"
			className="page-container flex flex-col gap-10 pb-[120px]"
		>
			<h2
				id="usedin-title"
				className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em]"
			>
				Used in programs
			</h2>
			<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{programs.map((program) => (
					<li key={program.slug}>
						<Link
							href={`/programs/${program.slug}`}
							className="flex h-full flex-col gap-2 rounded-[20px] border border-ink-150 p-6 transition-colors hover:border-ink-950"
						>
							<span className="eyebrow text-ink-500">{program.meta}</span>
							<span className="font-display text-[22px] font-bold leading-tight">
								{program.name}
							</span>
							<span className="text-[15px] text-ink-500">{program.level}</span>
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
