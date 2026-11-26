import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { ImageSlot } from "@/components/ui/ImageSlot";
import {
	categories,
	equipmentOptions,
	labelOf,
	levels,
} from "@/lib/data/taxonomy";
import type { Exercise } from "@/lib/types/exercise";
import { AddToWorkoutButton } from "@/components/workouts/AddToWorkoutButton";

export function SelectedPanel({ exercise }: { exercise: Exercise }) {
	return (
		<article
			aria-labelledby="selected-exercise-title"
			data-theme="dark"
			key={exercise.slug}
			className="session-enter mb-10 flex flex-col gap-6 rounded-[28px] bg-ink-950 p-6 text-white"
		>
			<div className="relative">
				<ImageSlot
					alt={exercise.image.alt}
					src={exercise.image.src}
					tone={exercise.image.tone}
					caption="VIDEO · demo loop, 3 angles"
					rounded="rounded-[20px]"
					className="min-h-[340px]"
				/>
				<span
					aria-hidden="true"
					className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-950"
				>
					<Icon name="play" size={24} />
				</span>
			</div>

			<div className="flex flex-wrap gap-2">
				<Badge variant="outline" tone="dark">
					{labelOf(categories, exercise.category)}
				</Badge>
				<Badge tone="dark">{labelOf(levels, exercise.level)}</Badge>
			</div>

			<div>
				<h2
					id="selected-exercise-title"
					className="font-display text-[48px] font-bold leading-none tracking-[-0.04em]"
				>
					{exercise.name}
				</h2>
				<p className="mt-3 text-ink-300">
					{exercise.muscles} · {labelOf(equipmentOptions, exercise.equipment)}
				</p>
			</div>

			<div>
				<h3 className="eyebrow text-ink-400">Coaching cues</h3>
				<ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] text-ink-150">
					{exercise.cues.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ol>
			</div>

			<div className="flex flex-wrap items-center gap-4 border-t border-ink-800 pt-5">
				<p className="mr-auto font-mono text-sm text-ink-300">{exercise.rx}</p>
				<AddToWorkoutButton exercise={exercise} />

				<Link
					href={`/exercises/${exercise.slug}`}
					className="inline-flex min-h-11 items-center text-sm font-semibold"
				>
					View full page →
				</Link>
			</div>
		</article>
	);
}
