import Link from "next/link";
import { ImageSlot } from "@/components/ui/ImageSlot";
import {
	getRelatedPrograms,
	programDetailCopy,
	type ProgramWithDetail,
} from "@/lib/data/programDetails";
import type { Program } from "@/lib/data/programs";

/** Compact ProgramCard: image, name and meta only. */
function RelatedCard({ program }: { program: Program }) {
	return (
		<Link
			href={`/programs/${program.slug}`}
			className="flex flex-col gap-4 rounded-md"
		>
			<ImageSlot
				alt={program.image.alt}
				src={program.image.src}
				tone={program.image.tone}
				sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
				className="aspect-[16/10]"
			/>
			<h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.025em]">
				{program.name}
			</h3>
			<p className="font-mono text-[12px]">{program.meta}</p>
		</Link>
	);
}

export function Related({ detail }: { detail: ProgramWithDetail }) {
	return (
		<section
			aria-labelledby="related-title"
			className="border-t border-ink-150"
		>
			<div className="page-container flex flex-col gap-10 pb-36 pt-24">
				<h2
					id="related-title"
					className="font-display text-[44px] font-extrabold leading-none tracking-[-0.04em]"
				>
					{programDetailCopy.relatedTitle}
				</h2>
				<ul className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-6">
					{getRelatedPrograms(detail).map((program, index) => (
						<li
							key={program.slug}
							data-reveal=""
							style={{ "--reveal-index": index } as React.CSSProperties}
						>
							<RelatedCard program={program} />
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
