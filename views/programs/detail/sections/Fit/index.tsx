import { ImageSlot } from "@/components/ui/ImageSlot";
import {
	programDetailCopy,
	type ProgramWithDetail,
} from "@/lib/data/programDetails";

interface ListColumnProps {
	id: string;
	title: string;
	items: string[];
	revealIndex: number;
}

function ListColumn({ id, title, items, revealIndex }: ListColumnProps) {
	return (
		<div
			data-reveal=""
			style={{ "--reveal-index": revealIndex } as React.CSSProperties}
			className="flex flex-col gap-4"
		>
			<h2
				id={id}
				className="font-display text-[32px] font-bold leading-tight tracking-[-0.03em]"
			>
				{title}
			</h2>
			<ul aria-labelledby={id} className="divide-y divide-ink-200">
				{items.map((item) => (
					<li key={item} className="py-3.5">
						{item}
					</li>
				))}
			</ul>
		</div>
	);
}

export function Fit({ detail }: { detail: ProgramWithDetail }) {
	const { coach } = detail;

	return (
		<section aria-label="Who it's for and what you need" className="bg-ink-50">
			<div className="page-container grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-12 py-24">
				<ListColumn
					id="fit-title"
					title={programDetailCopy.fitTitle}
					items={detail.fit}
					revealIndex={0}
				/>
				<ListColumn
					id="kit-title"
					title={programDetailCopy.kitTitle}
					items={detail.kit}
					revealIndex={1}
				/>

				<figure
					data-reveal=""
					style={{ "--reveal-index": 2 } as React.CSSProperties}
					className="flex flex-col gap-5"
				>
					<ImageSlot
						alt={coach.portrait.alt}
						src={coach.portrait.src}
						tone={coach.portrait.tone}
						rounded="rounded-full"
						sizes="72px"
						className="size-[72px] shrink-0"
					/>
					{/* Your turn: figcaption (coach.name, coach.role) and blockquote (coach.quote) */}
					<figcaption>
						<strong className="block font-semibold">{coach.name}</strong>
						<span className="text-ink-500">{coach.role}</span>
					</figcaption>
					<blockquote className="font-display text-2xl font-semibold leading-[1.3]">
						{coach.quote}
					</blockquote>
				</figure>
			</div>
		</section>
	);
}
