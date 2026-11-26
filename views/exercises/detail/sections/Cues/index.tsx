import type { Exercise } from "@/lib/types/exercise";

export function Cues({ exercise }: { exercise: Exercise }) {
	return (
		<section
			aria-labelledby="cues-title"
			className="page-container flex flex-col gap-10 pb-[120px]"
		>
			<h2
				id="cues-title"
				className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em]"
			>
				Coaching cues
			</h2>
			<ul className="grid gap-4 md:grid-cols-3">
				{exercise.cues.map((cue, index) => (
					<li
						key={cue}
						className="flex flex-col gap-4 rounded-[20px] bg-ink-50 p-8"
					>
						<span className="eyebrow text-ink-500">Cue {index + 1}</span>
						<p className="text-lg font-semibold leading-snug">{cue}</p>
					</li>
				))}
			</ul>
		</section>
	);
}
