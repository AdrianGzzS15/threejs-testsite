import Form from "next/form";
import { Icon } from "@/components/ui/Icon";
import {
	exercisesHref,
	toSearchParams,
	type ExerciseQuery,
} from "@/lib/exercises/query";
import { ChipLink } from "@/components/ui/Chip";
import { categories } from "@/lib/data/taxonomy";

export function Header({ query }: { query: ExerciseQuery }) {
	const kept = toSearchParams({
		...query,
		q: "",
		page: 1,
		exercise: undefined,
	});

	return (
		<section
			aria-labelledby="exercises-title"
			className="page-container flex flex-col gap-10 pb-10 pt-24"
		>
			<div className="flex flex-wrap items-end justify-between gap-6">
				<h1
					id="exercises-title"
					className="font-display text-[clamp(64px,10vw,160px)] font-extrabold leading-[0.85] tracking-[-0.055em]"
				>
					Exercises
				</h1>

				<Form
					action="/exercises"
					role="search"
					className="w-full max-w-[420px]"
				>
					{[...kept].map(([name, value]) => (
						<input key={name} type="hidden" name={name} value={value} />
					))}

					<label htmlFor="exercise-search" className="text-sm font-medium">
						Search exercises
					</label>
					<div className="relative mt-2">
						<Icon
							name="search"
							size={20}
							className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500"
						/>
						<input
							key={query.q}
							id="exercise-search"
							type="search"
							name="q"
							defaultValue={query.q}
							placeholder="Name, muscle or equipment"
							className="h-[52px] w-full rounded-[14px] border border-ink-300 bg-white pl-12 pr-4 text-[15px] text-ink-950 placeholder:text-ink-500 hover:border-ink-950"
						/>
					</div>
				</Form>
			</div>
			<nav aria-label="Exercise categories">
				<ul className="flex flex-wrap gap-2">
					{/* Your turn: one <li> with a ChipLink per category */}
					{categories.map((category) => (
						<li key={category.id}>
							<ChipLink
								href={exercisesHref({
									...query,
									category: category.id,
									page: 1,
									exercise: undefined,
								})}
								active={query.category === category.id}
								scroll={false}
							>
								{category.label}
							</ChipLink>
						</li>
					))}
				</ul>
			</nav>
		</section>
	);
}
