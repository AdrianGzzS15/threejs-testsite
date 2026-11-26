export function Header() {
	return (
		<section
			aria-labelledby="workouts-title"
			className="page-container flex flex-col gap-8 pb-14 pt-24"
		>
			<p className="eyebrow text-ink-500">My workouts</p>
			<div className="flex flex-wrap items-end justify-between gap-6">
				<h1
					id="workouts-title"
					className="font-display text-[clamp(48px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]"
				>
					Build it. Save it. Start it.
				</h1>
				<p className="max-w-[40ch] text-lg leading-[1.55] text-ink-500">
					Add exercises from the library, set your sets and reps, then start the
					session.
				</p>
			</div>
		</section>
	);
}
