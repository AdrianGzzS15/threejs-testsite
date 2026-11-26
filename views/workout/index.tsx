"use client";

import { ButtonLink } from "@/components/ui/Button";
import { useWorkouts } from "@/hooks/useWorkouts";
import { getExercise } from "@/lib/data/exercises";
import { formatDose } from "@/lib/workouts/format";
import { estimateMinutes } from "@/lib/workouts/reducer";

interface WorkoutSessionViewProps {
	workoutId?: string;
	draft: boolean;
}

export default function WorkoutSessionView({
	workoutId,
	draft,
}: WorkoutSessionViewProps) {
	const { workouts, ready } = useWorkouts();
	const workout = draft
		? workouts.draft
		: workouts.saved.find((saved) => saved.id === workoutId);

	if (!ready) {
		return (
			<div
				aria-busy="true"
				className="page-container flex animate-pulse flex-col gap-10 pb-24 pt-24"
			>
				<p role="status" className="sr-only">
					Loading workout
				</p>
				<div className="h-3.5 w-48 rounded-full bg-ink-100" />
				<div className="h-[clamp(48px,7vw,112px)] w-3/5 rounded-2xl bg-ink-100" />
				<div className="h-64 rounded-2xl bg-ink-100" />
			</div>
		);
	}

	if (!workout || workout.items.length === 0) {
		return (
			<section
				aria-labelledby="session-title"
				className="page-container flex flex-col items-start gap-6 pb-24 pt-24"
			>
				<h1
					id="session-title"
					className="font-display text-[clamp(40px,5vw,72px)] font-extrabold leading-[0.95] tracking-[-0.04em]"
				>
					{draft ? "Your workout is empty." : "Workout not found."}
				</h1>
				<p className="text-lg text-ink-500">
					It may have been deleted, or the link is out of date.
				</p>
				<ButtonLink href="/workouts" size="sm">
					Back to my workouts
				</ButtonLink>
			</section>
		);
	}

	const count = workout.items.length;

	return (
		<section
			aria-labelledby="session-title"
			className="page-container flex flex-col gap-10 pb-24 pt-24"
		>
			<div className="flex flex-col gap-6">
				<p className="eyebrow text-ink-500">
					≈ {estimateMinutes(workout)} min · {count}{" "}
					{count === 1 ? "exercise" : "exercises"}
				</p>
				<h1
					id="session-title"
					className="font-display text-[clamp(48px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]"
				>
					{workout.name.trim() || "Untitled workout"}
				</h1>
			</div>

			<ol className="max-w-[720px]">
				{workout.items.map((item, index) => (
					<li
						key={item.id}
						className="flex flex-wrap items-baseline gap-x-6 border-t border-ink-150 py-5 last:border-b"
					>
						<span
							aria-hidden="true"
							className="w-8 font-mono text-sm text-ink-500"
						>
							{String(index + 1).padStart(2, "0")}
						</span>
						<span className="flex-[1_1_200px] font-display text-xl font-bold">
							{getExercise(item.exerciseSlug)?.name ?? item.exerciseSlug}
						</span>
						<span className="font-mono text-sm text-ink-500">
							{formatDose(item.dose)}
						</span>
					</li>
				))}
			</ol>

			<div className="flex flex-col items-start gap-4">
				<p className="text-[15px] text-ink-500">Workout player coming next.</p>
				<ButtonLink href="/workouts" intent="secondary" size="sm">
					Back to my workouts
				</ButtonLink>
			</div>
		</section>
	);
}
