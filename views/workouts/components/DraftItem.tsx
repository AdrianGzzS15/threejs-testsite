"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { useWorkouts } from "@/hooks/useWorkouts";
import { getExercise } from "@/lib/data/exercises";
import { defaultExerciseQuery, exercisesHref } from "@/lib/exercises/query";
import type { WorkoutItem } from "@/lib/types/workout";
import { DoseFields } from "./DoseFields";

const iconButton =
	"inline-flex size-11 items-center justify-center rounded-full text-ink-950 transition-colors hover:bg-ink-100 aria-disabled:cursor-default aria-disabled:text-ink-300 aria-disabled:hover:bg-transparent";

interface DraftItemProps {
	item: WorkoutItem;
	index: number;
	count: number;
}

export function DraftItem({ item, index, count }: DraftItemProps) {
	const { dispatch } = useWorkouts();
	const exercise = getExercise(item.exerciseSlug);
	if (!exercise) return null;

	const atTop = index === 0;
	const atBottom = index === count - 1;

	function remove(button: HTMLButtonElement) {
		const row = button.closest("li");
		const neighbour = row?.nextElementSibling ?? row?.previousElementSibling;
		dispatch({ type: "REMOVE_ITEM", id: item.id });
		const target =
			neighbour?.querySelector<HTMLElement>("[data-remove]") ??
			document.getElementById("workout-name");
		target?.focus();
	}

	return (
		<li
			data-flip-id={item.id}
			className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4"
		>
			<span aria-hidden="true" className="w-7 font-mono text-sm text-ink-500">
				{String(index + 1).padStart(2, "0")}
			</span>
			<Link
				href={exercisesHref({
					...defaultExerciseQuery,
					exercise: exercise.slug,
				})}
				className="min-w-0 flex-[1_1_180px] font-display text-lg font-bold tracking-[-0.01em] underline-offset-4 hover:underline"
			>
				{exercise.name}
			</Link>

			<DoseFields item={item} name={exercise.name} />

			<div className="flex">
				<button
					type="button"
					aria-label={`Move ${exercise.name} up`}
					aria-disabled={atTop}
					onClick={() =>
						{if(!atTop)
						dispatch({ type: "MOVE_ITEM", id: item.id, direction: "up" })}
					}
					className={iconButton}
				>
					<Icon name="chevron-down" size={20} className="rotate-180" />
				</button>
				<button
					type="button"
					aria-label={`Move ${exercise.name} down`}
					aria-disabled={atBottom}
					onClick={() =>
						{if (!atBottom)
						dispatch({ type: "MOVE_ITEM", id: item.id, direction: "down" })}
					}
					className={iconButton}
				>
					<Icon name="chevron-down" size={20} />
				</button>
				<button
					type="button"
					data-remove
					aria-label={`Remove ${exercise.name}`}
					onClick={(event) => remove(event.currentTarget)}
					className={iconButton}
				>
					<Icon name="close" size={20} />
				</button>
			</div>
		</li>
	);
}
