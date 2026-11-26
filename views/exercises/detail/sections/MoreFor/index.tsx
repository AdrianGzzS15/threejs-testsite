import type { Exercise } from "@/lib/types/exercise";
import { exercises } from "@/lib/data/exercises";
import { ExerciseCard } from "@/views/exercises/components/ExerciseCard";
import { muscleLabel } from "@/lib/data/taxonomy";

export function MoreFor({ exercise }: { exercise: Exercise }) {
	const related = exercises
		.filter(
			(other) =>
				other.muscleGroup === exercise.muscleGroup &&
				other.slug !== exercise.slug,
		)
		.slice(0, 4);

	if(related.length === 0) return null;

	return (
		<section
			aria-labelledby="more-for-title"
			className="page-container flex flex-col gap-10 pb-[120px]"
		>
			<h2
				id="more-for-title"
				className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em]"
			>
				More for {muscleLabel(exercise.muscleGroup)}
			</h2>
			<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{related.map((item) => (
					<li key={item.slug}>
						<ExerciseCard href={`/exercises/${item.slug}`} exercise={item} />
					</li>
				))}
			</ul>
		</section>
	);
}
