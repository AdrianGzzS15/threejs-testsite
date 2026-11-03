import Link from "next/link";
import type { Coach } from "@/lib/data/explore";
import { ImageSlot } from "@/components/ui/ImageSlot";

export function CoachCard({ coach }: { coach: Coach }) {
  return (
    <>
      <ImageSlot
        alt={coach.image.alt}
        src={coach.image.src}
        tone={coach.image.tone}
        caption="IMG · portrait"
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[3/4]"
      />
      <h3 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em]">{coach.name}</h3>
      <p className="text-[15px] text-ink-500">{coach.focus}</p>
      <Link
        href={`/coaches/${coach.slug}`}
        aria-label={`View programs by ${coach.name}`}
        className="inline-flex min-h-11 items-center self-start text-sm font-semibold underline underline-offset-4"
      >
        View programs
      </Link>
    </>
  );
}
