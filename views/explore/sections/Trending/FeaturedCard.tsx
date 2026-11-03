import Link from "next/link";
import type { ExploreItem } from "@/lib/data/explore";
import { Badge } from "@/components/ui/Badge";
import { ImageSlot } from "@/components/ui/ImageSlot";

/** Full-bleed dark card; `kind` ("Program · Kettlebell") becomes its badges. */
export function FeaturedCard({ item }: { item: ExploreItem }) {
  const [primary, ...secondary] = item.kind.split(" · ");

  return (
    <Link
      href={item.href}
      data-theme="dark"
      // The card is dark but sits on white, so keep the dark focus ring.
      className="group relative flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-lg bg-ink-900 text-white focus-visible:outline-ink-950 lg:min-h-[620px]"
    >
      <ImageSlot
        alt={item.image.alt}
        src={item.image.src}
        tone={item.image.tone}
        caption="IMG"
        rounded="rounded-none"
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="!absolute inset-0"
      />
      <div className="relative flex flex-col gap-4 bg-[linear-gradient(0deg,rgba(10,10,10,.9),transparent)] p-9 pt-28">
        <div className="flex flex-wrap gap-2">
          <Badge variant="solid" tone="dark">
            {primary}
          </Badge>
          {secondary.map((label) => (
            <Badge key={label} variant="outline" tone="dark">
              {label}
            </Badge>
          ))}
        </div>
        <h3 className="font-display text-[clamp(40px,4.5vw,64px)] font-extrabold leading-[0.95] tracking-[-0.04em] decoration-2 underline-offset-[6px] group-hover:underline group-focus-visible:underline">
          {item.title}
        </h3>
        {item.description && (
          <p className="max-w-[46ch] text-[17px] leading-normal text-[#D4D4D4]">{item.description}</p>
        )}
        <p className="font-mono text-[13px] tracking-[0.04em] text-ink-300">{item.meta}</p>
      </div>
    </Link>
  );
}
