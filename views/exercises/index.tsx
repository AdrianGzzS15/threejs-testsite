import { exercisesHref, type ExerciseQuery } from "@/lib/exercises/query";
import type { Exercise } from "@/lib/types/exercise";
import { Header } from "./sections/Header";
import { FilterSidebar } from "./components/FilterSidebar";
import { SortSelect } from "./components/SortSelect";
import { categories, labelOf, muscleLabel } from "@/lib/data/taxonomy";
import { ExerciseCard } from "./components/ExerciseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { SelectedPanel } from "./components/SelectedPanel";
import { RememberLibraryHref } from "./components/RememberLibraryHref";
import { FocusNewResults, LoadMoreLink } from "./components/LoadMoreLink";

interface ExercisesViewProps {
	query: ExerciseQuery;
	results: Exercise[];
}

export default function ExercisesView({ query, results }: ExercisesViewProps) {
	const PAGE_SIZE = 12;
	const visible = results.slice(0, query.page * PAGE_SIZE);
	// An ?exercise= that the current filters exclude falls back to the first result.
	const selected =
		results.find((exercise) => exercise.slug === query.exercise) ?? results[0];

	return (
		<>
			<Header query={query} />
			<RememberLibraryHref href={exercisesHref(query)} />
			<section
				aria-label="Exercise library"
				className="page-container flex flex-wrap gap-12 pb-24"
			>
				<aside aria-labelledby="filters-title" className="flex-[1_1_240px]">
					<FilterSidebar query={query} />
				</aside>
				<div className="flex-[999_1_640px]">
					{selected && <SelectedPanel exercise={selected} />}
					<section aria-labelledby="results-title">
						<h2 id="results-title" className="sr-only">
							Results
						</h2>
						{/* count + sort row, list / empty state, Load more */}
						<div className="mb-6 flex flex-wrap items-end justify-between gap-4">
							<p aria-live="polite" className="text-[15px] text-ink-500 ">
								<strong className="text-ink-950">{results.length}</strong>{" "}
								{results.length === 1 ? "exercise" : "exercises"}
								{" · "}
								{labelOf(categories, query.category)}
								{" · "}
								{muscleLabel(query.muscle)}
							</p>
							<SortSelect query={query} />
						</div>
						{results.length === 0 ? (
							<EmptyState title="No exercises match these filters.">
								<p className="-mt-3 text-[15px] text-ink-500">
									Try another category, or clear the muscle group.
								</p>
								<div className="flex flex-wrap gap-3">
									{query.muscle !== "all" && (
										<ButtonLink
											href={exercisesHref({
												...query,
												muscle: "all",
												page: 1,
												exercise: undefined,
											})}
											scroll={false}
											intent="secondary"
											size="sm"
										>
											Clear muscle group
										</ButtonLink>
									)}
									<ButtonLink href="/exercises" scroll={false} size="sm">
										Reset all
									</ButtonLink>
								</div>
							</EmptyState>
						) : (
							<>
								<ul
									data-results
									className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4"
								>
									{visible.map((item) => (
										<li key={item.slug}>
											<ExerciseCard
												exercise={item}
												selected={item.slug === selected?.slug}
												scroll={false}
												href={exercisesHref({
													...query,
													exercise: item.slug,
												})}
											/>
										</li>
									))}
								</ul>
								<FocusNewResults count={visible.length} />
								{visible.length < results.length && (
									<div className="mt-10 flex justify-center">
										<LoadMoreLink
											href={exercisesHref({ ...query, page: query.page + 1 })}
											nextIndex={visible.length}
										/>
									</div>
								)}
							</>
						)}
					</section>
				</div>
			</section>
		</>
	);
}
