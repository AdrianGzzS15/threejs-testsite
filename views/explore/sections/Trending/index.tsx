import type { ExploreItem } from "@/lib/data/explore";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClearFilters } from "../ClearFilters";
import { FeaturedCard } from "./FeaturedCard";
import { TrendingCard } from "./TrendingCard";

/** Receives already-filtered items; the featured one spans 2×2 from lg up. */
export function Trending({ items }: { items: ExploreItem[] }) {
  return (
    <section aria-labelledby="trending-title" className="page-container flex flex-col gap-8 pb-24 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="trending-title" className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.035em]">
          Trending this week
        </h2>
        <p className="font-mono text-[13px] text-ink-500">UPDATED MONDAYS</p>
      </div>

      {items.length > 0 ? (
        // auto-fill (not auto-fit) so a filtered-down list keeps its card size.
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
          {items.map((item, i) => (
            <li
              key={item.id}
              data-reveal=""
              style={{ "--reveal-index": i } as React.CSSProperties}
              className={item.featured ? "lg:col-span-2 lg:row-span-2" : undefined}
            >
              {item.featured ? <FeaturedCard item={item} /> : <TrendingCard item={item} />}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Nothing trending matches these filters.">
          <ClearFilters />
        </EmptyState>
      )}
    </section>
  );
}
