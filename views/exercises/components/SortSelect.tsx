"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { exerciseSortOptions } from "@/lib/data/taxonomy";
import {
	type ExerciseQuery,
	exercisesHref,
	parseExerciseParams,
	toSearchParams,
} from "@/lib/exercises/query";

// Select expects { value, label }; the taxonomy uses { id, label }.
const options = exerciseSortOptions.map(({ id, label }) => ({ value: id, label }));

export function SortSelect({ query }: { query: ExerciseQuery }) {
	const router = useRouter();
	const kept = toSearchParams({ ...query, sort: "az", page: 1 });

	function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
		const { sort } = parseExerciseParams({ sort: event.target.value });
		router.replace(exercisesHref({ ...query, sort, page: 1 }), { scroll: false });
	}

	return (
		<form action="/exercises" method="get" className="flex items-end gap-2">
			{[...kept].map(([name, value]) => (
				<input key={name} type="hidden" name={name} value={value} />
			))}
			<Select
				id="exercise-sort"
				name="sort"
				label="Sort by"
				options={options}
				fieldSize="sm"
				defaultValue={query.sort}
				onChange={onChange}
				className="w-[220px]"
				labelClassName="text-sm font-medium text-ink-500"
			/>
			<noscript>
				<Button type="submit" intent="secondary" tone="light" size="sm">
					Sort
				</Button>
			</noscript>
		</form>
	);
}
