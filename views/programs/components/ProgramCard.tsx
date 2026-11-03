import Link from "next/link";
import type { Program } from "@/lib/data/programs";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { ImageSlot } from "@/components/ui/ImageSlot";

/** Grid card: one link, no nested controls. */
export function ProgramCard({ program }: { program: Program }) {
	return (
		<Link
			href={`/programs/${program.slug}`}
			className="group flex flex-col gap-5 rounded-card"
		>
			<div className="relative">
				<ImageSlot
					alt={program.image.alt}
					src={program.image.src}
					tone={program.image.tone}
					rounded="rounded-card"
					sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
					className="aspect-[5/4]"
				/>
				<Badge variant="solid" tone="dark" className="absolute left-4 top-4">
					{program.discipline}
				</Badge>
				<span
					aria-hidden="true"
					className="data absolute bottom-4 left-4 text-ink-600"
				>
					IMG
				</span>
			</div>

			<div className="flex items-center justify-between gap-4">
				<h3 className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.025em]">
					{program.name}
				</h3>
				<Icon
					name="arrow-right"
					size={22}
					className="shrink-0 transition-transform duration-200 ease-out-expo group-hover:translate-x-1 group-focus-visible:translate-x-1"
				/>
			</div>

			<p className="text-[15px] leading-normal text-ink-500">
				{program.description}
			</p>

			
			<div className="flex flex-wrap gap-2">
				<Badge variant="level">
					{program.level}
				</Badge>
				<Badge variant="meta">
					{program.meta}
				</Badge>
			</div>
		</Link>
	);
}
