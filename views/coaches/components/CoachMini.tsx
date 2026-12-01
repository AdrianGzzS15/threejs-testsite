import Link from "next/link";
import { ImageSlot } from "@/components/ui/ImageSlot";
import type { Coach } from "@/lib/types/content";

/** One-link coach credit: portrait, name, focus. */
export function CoachMini({ coach, portrait = "size-[72px]" }: { coach: Coach; portrait?: string }) {
	return (
		<Link href={`/coaches/${coach.slug}`} className="group flex items-center gap-4 self-start rounded-2xl">
			<ImageSlot
				alt={coach.portrait.alt}
				src={coach.portrait.src}
				tone={coach.portrait.tone}
				rounded="rounded-full"
				sizes="72px"
				className={`shrink-0 ${portrait}`}
			/>
			<span className="flex flex-col">
				<span className="text-lg font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline">
					{coach.name}
				</span>
				<span className="text-[15px] text-ink-500">{coach.focus}</span>
			</span>
		</Link>
	);
}
