import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { AddToWorkoutButton } from "@/components/workouts/AddToWorkoutButton";
import {
	categories,
	equipmentOptions,
	labelOf,
	levels,
} from "@/lib/data/taxonomy";
import { defaultExerciseQuery, exercisesHref } from "@/lib/exercises/query";
import type { Exercise } from "@/lib/types/exercise";
import { BackToLibraryLink } from "@/views/exercises/detail/components/BackToLibraryLink";


export function Hero({ exercise }: { exercise: Exercise }) {
	const category = labelOf(categories, exercise.category);
	const stats = [
		{ label: "Muscles", value: exercise.muscles },
		{
			label: "Equipment",
			value: labelOf(equipmentOptions, exercise.equipment),
		},
		{ label: "Level", value: labelOf(levels, exercise.level) },
		{ label: "Dose", value: exercise.rx },
	];

	return (
		<section
			data-theme="dark"
			aria-labelledby="exercise-title"
			className="bg-ink-950 text-white"
		>
			<div className="page-container flex flex-col gap-10 pb-20 pt-10">
				<Breadcrumb
					items={[
						{ label: "Exercises", href: "/exercises" },
						{
							label: category,
							href: exercisesHref({
								...defaultExerciseQuery,
								category: exercise.category,
							}),
						},
						{ label: exercise.name },
					]}
				/>

				<div className="flex flex-wrap gap-10">
					<ImageSlot
						alt={exercise.image.alt}
						src={exercise.image.src}
						tone={exercise.image.tone}
						caption="VIDEO · demo loop, 3 angles"
						rounded="rounded-[28px]"
						className="min-h-[320px] md:min-h-[560px] flex-[1_1_420px]"
						priority
					/>

					<div className="flex flex-[1_1_420px] flex-col justify-center gap-6">
						<div className="flex flex-wrap gap-2">
							<Badge variant="outline" tone="dark">
								{category}
							</Badge>
							<Badge tone="dark">{labelOf(levels, exercise.level)}</Badge>
						</div>
						<h1
							id="exercise-title"
							className="font-display text-[clamp(56px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]"
						>
							{exercise.name}
						</h1>
						<p className="max-w-[48ch] text-lg leading-[1.55] text-ink-300">
							{exercise.summary}
						</p>

						<dl className="grid grid-cols-2 gap-px border-y border-ink-700 bg-ink-700">

							{stats.map((stat) => (
								<div
									key={stat.label}
									className="flex flex-col gap-2 bg-ink-950 px-4 py-5"
								>
									<dt className="eyebrow text-ink-400">
										{stat.label}
									</dt>
									<dd className="text-[17px] font-semibold leading-snug">

										{stat.value}
									</dd>
								</div>
							))}
						</dl>

						<div className="flex flex-wrap gap-3">
							<AddToWorkoutButton exercise={exercise} />
							<BackToLibraryLink />
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
