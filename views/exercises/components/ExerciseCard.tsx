import Link from "next/link";
import { cx } from "class-variance-authority";
import { Badge } from "@/components/ui/Badge";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { equipmentOptions, labelOf, levels } from "@/lib/data/taxonomy";
import type { Exercise } from "@/lib/types/exercise";

interface ExerciseCardProps {
	exercise: Exercise;
	href: string;
	selected?: boolean ;
	/** false keeps the scroll position, for selecting cards inside the library. */
	scroll?: boolean;
}

export function ExerciseCard({
	exercise,
	href,
	selected = false,
	scroll = true,
}: ExerciseCardProps) {
	return (
		<Link
			href={href}
			scroll={scroll}
			aria-current={selected ? "true" : undefined}
className={cx(
	"group flex h-full flex-col gap-4 rounded-[20px] border p-[13px] transition-colors duration-(--duration-fast)",
	selected
		? "border-ink-950 shadow-[0_0_0_1px_var(--color-ink-950)]"
		: "border-ink-200 hover:border-ink-950",
)}
		>
			<div className="overflow-hidden rounded-[12px] aspect-[4/3]">
				<ImageSlot
					alt={exercise.image.alt}
					src={exercise.image.src}
					tone={exercise.image.tone}
					rounded="rounded-[12px]"
					className="size-full transition-transform duration-(--duration-base) ease-out-expo motion-safe:group-hover:scale-[1.02] motion-safe:group-focus-visible:scale-[1.02]"
					sizes="(min-width: 1024px) 25vw, 100vw"
				/>
			</div>
			<div className="flex flex-col gap-1 px-1">
				<h3 className="font-display text-xl font-bold tracking-[-0.02em]">
					{exercise.name}
				</h3>
				<p className="text-sm text-ink-500">{exercise.muscles}</p>
			</div>
			<div className="mt-auto flex flex-wrap gap-2 px-1">
				<Badge variant="meta">
					{labelOf(equipmentOptions, exercise.equipment)}
				</Badge>
				<Badge variant={exercise.level}>{labelOf(levels, exercise.level)}</Badge>
			</div>
		</Link>
	);
}
