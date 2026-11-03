import { exploreIntro, type ExploreFilters as Filters } from "@/lib/data/explore";
import { ExploreFilters } from "./ExploreFilters";

/** Page header: title, intro, search and filters. */
export function Explore({ filters }: { filters: Filters }) {
  return (
    <section aria-labelledby="explore-title" className="page-container flex flex-col gap-10 pb-12 pt-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1
          id="explore-title"
          className="font-display text-[clamp(64px,10vw,160px)] font-extrabold leading-[0.85] tracking-[-0.055em]"
        >
          Explore
        </h1>
        <p className="max-w-[38ch] text-lg leading-[1.55] text-ink-500">{exploreIntro}</p>
      </div>
      <ExploreFilters filters={filters} />
    </section>
  );
}
