import type { Exercise } from "@/lib/types/exercise";

export function Steps({ exercise }: { exercise: Exercise }) {
	return (
		<section
			aria-labelledby="steps-title"
			className="page-container flex flex-wrap gap-12 py-[120px]"
		>
			<h2
				id="steps-title"
				className="flex-[1_1_280px] font-display text-[56px] font-extrabold leading-none tracking-[-0.04em]"
			>
				How to do it
			</h2>

			<ol className="min-w-0 flex-[2_1_560px]">
				{exercise.steps.map((step, index) => (
					<li
						key={step}
						className="flex gap-6 border-t border-ink-150 py-6 last:border-b"
					>
						<span
							aria-hidden="true"
							className="w-14 shrink-0 font-mono text-[32px] leading-none text-ink-500"
						>
							{String(index + 1).padStart(2, "0")}
						</span>
						<p className="max-w-[60ch] text-lg leading-[1.55]">{step}</p>
					</li>
				))}
			</ol>
		</section>
	);
}
