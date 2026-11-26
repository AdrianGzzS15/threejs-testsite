"use client";

import { useWorkouts } from "@/hooks/useWorkouts";
import { SavedWorkoutCard } from "./SavedWorkoutCard";

export function SavedWorkouts() {
	const { workouts, ready } = useWorkouts();

	return (
		<section aria-labelledby="saved-title" className="flex flex-col gap-6">
			<h2
				id="saved-title"
				tabIndex={-1}
				className="font-display text-[32px] font-extrabold leading-none tracking-[-0.03em] outline-none"
			>
				Saved workouts
			</h2>

			{!ready ? (
				<div aria-busy="true" className="flex animate-pulse flex-col gap-4">
					<div className="h-[148px] rounded-[20px] bg-ink-100" />
					<div className="h-[148px] rounded-[20px] bg-ink-100" />
				</div>
			) : workouts.saved.length === 0 ? (
				<p className="text-[15px] text-ink-500">
					No saved workouts yet. Build one, then press Save workout.
				</p>
			) : (
				<ul className="flex flex-col gap-4">
					{workouts.saved.map((workout) => (
						<SavedWorkoutCard key={workout.id} workout={workout} />
					))}
				</ul>
			)}
		</section>
	);
}
