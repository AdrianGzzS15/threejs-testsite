import Link from "next/link";
import { cx } from "class-variance-authority";
import { Icon } from "@/components/ui/Icon";
import { getExerciseByName } from "@/lib/data/exercises";
import type { Exercise } from "@/lib/types/exercise";

const card =
	"flex h-full flex-col gap-3 rounded-[20px] border border-ink-150 p-8";

export function Variations({ exercise }: { exercise: Exercise }) {
	const variations = [
		{ label: "Easier", name: exercise.easier },
		{ label: "Harder", name: exercise.harder },
	].flatMap(({ label, name }) => (name ? [{ label, name }] : []));

	if (variations.length === 0) return null;

	return (
		<section
			aria-labelledby="variations-title"
			className="page-container flex flex-col gap-10 pb-[120px]"
		>
			<h2
				id="variations-title"
				className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em]"
			>
				Variations
			</h2>
			<ul className="grid gap-4 md:grid-cols-2">
				{variations.map(({ label, name }) => {
					const match = getExerciseByName(name);
					const content = (
						<>
							<span className="eyebrow text-ink-500">{label}</span>
							<span className="font-display text-[28px] font-bold leading-tight">
								{name}
							</span>
						</>
					);

					return (
						<li key={label}>
							{match ? (
								<Link
									href={`/exercises/${match.slug}`}
									className={cx(
										card,
										"group transition-colors hover:border-ink-950",
									)}
								>
									{content}
									<span className="mt-auto inline-flex items-center gap-2 pt-3 text-[15px] font-semibold">
										View exercise
										<Icon
											name="arrow-right"
											size={18}
											className="transition-transform duration-(--duration-base) ease-out-expo motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
										/>
									</span>
								</Link>
							) : (
								<div className={card}>{content}</div>
							)}
						</li>
					);
				})}
			</ul>
		</section>
	);
}
