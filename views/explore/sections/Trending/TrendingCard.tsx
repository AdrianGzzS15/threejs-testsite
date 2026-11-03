import Link from "next/link";
import type { ExploreItem } from "@/lib/data/explore";
import { ImageSlot } from "@/components/ui/ImageSlot";

export function TrendingCard({ item }: { item: ExploreItem }) {
  return (
    <Link href={item.href} className="group flex flex-col gap-4">
      <ImageSlot
        alt={item.image.alt}
        src={item.image.src}
        tone={item.image.tone}
        caption="IMG"
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3]"
      />
      <p className="font-mono text-xs tracking-[0.08em] text-ink-500">{item.kind}</p>
      <h3 className="font-display text-2xl font-bold leading-[1.15] tracking-[-0.02em] underline-offset-4 group-hover:underline group-focus-visible:underline">
        {item.title}
      </h3>
      <p className="text-sm text-ink-500">{item.meta}</p>
    </Link>
  );
}
