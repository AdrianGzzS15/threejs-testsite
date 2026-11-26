"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
	equipmentOptions,
	muscleGroups,
	type LevelFilter,
	levels,
} from "@/lib/data/taxonomy";
import {
	type ExerciseQuery,
	exercisesHref,
	toSearchParams,
} from "@/lib/exercises/query";
import type { BodyView, EquipmentId } from "@/lib/types/exercise";
import { BodyMap } from "./BodyMap";

const legendClass = "eyebrow mb-2 text-ink-500";
const rowClass = "flex h-11 cursor-pointer items-center gap-3 text-[15px]";

export function FilterSidebar({ query }: { query: ExerciseQuery }) {
	const router = useRouter();
	const [, startTransition] = useTransition();
	const [current, setOptimistic] = useOptimistic(query);
	const [view, setView] = useState<BodyView>(
		() =>
			muscleGroups.find((group) => group.id === query.muscle)?.view ?? "front",
	);

	function apply(patch: Partial<ExerciseQuery>) {
		const next = { ...current, ...patch, page: 1, exercise: undefined };
		startTransition(() => {
			setOptimistic(next);
			router.replace(exercisesHref(next), { scroll: false });
		});
	}

	function toggleEquipment(id: EquipmentId) {
		apply({
			equipment: current.equipment.includes(id)
				? current.equipment.filter((item) => item !== id)
				: [...current.equipment, id],
		});
	}

	const cleared = {
		equipment: [],
		level: "any" as LevelFilter,
		page: 1,
		exercise: undefined,
	};
	const kept = toSearchParams({ ...current, ...cleared });
	const resetHref = exercisesHref({ ...current, ...cleared, muscle: "all" });

	return (
		<form
			action="/exercises"
			method="get"
			onSubmit={(event) => event.preventDefault()}
			className="flex flex-col gap-8"
		>
			{[...kept].map(([name, value]) => (
				<input key={name} type="hidden" name={name} value={value} />
			))}

			<div className="flex items-center justify-between">
				<h2 id="filters-title" className="font-display text-2xl font-bold tracking-[-0.025em]">
					Filters
				</h2>
				<Link
					href={resetHref}
					scroll={false}
					className="inline-flex min-h-11 items-center text-sm font-semibold underline"
				>
					Reset
				</Link>
			</div>

			<BodyMap
				value={current.muscle}
				view={view}
				onSelect={(muscle) => apply({ muscle })}

				onViewChange={setView}
			/>

			<fieldset>
				<legend className={legendClass}>Equipment</legend>
				{equipmentOptions.map((option) => (
					<label key={option.id} className={rowClass}>
						<input
							type="checkbox"
							name="equipment"
							value={option.id}
							checked={current.equipment.includes(option.id)}
							onChange={() => toggleEquipment(option.id)}
							className="size-4 accent-ink-950"
						/>
						{option.label}
					</label>
				))}
			</fieldset>

			<fieldset>
				<legend className={legendClass}>Difficulty</legend>
				{levels.map((option) => (
					<label key={option.id} className={rowClass}>
						<input
							type="radio"
							name="level"
							value={option.id}
							checked={current.level === option.id}
							onChange={() =>
								apply({
									level: option.id,
								})
							}
							className="size-4 accent-ink-950"
						/>
						{option.label}
					</label>
				))}
			</fieldset>

			<noscript>
				<Button type="submit" intent="secondary" tone="light">
					Apply filters
				</Button>
			</noscript>
		</form>
	);
}
