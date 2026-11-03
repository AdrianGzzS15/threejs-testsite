import { coaches, type ExploreFilters, type ExploreItem, type QuickSession } from "@/lib/data/explore";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { Explore } from "./sections/Explore";
import { Trending } from "./sections/Trending";
import { QuickSessions } from "./sections/QuickSessions";
import { Coaches } from "./sections/Coaches";

interface ExploreViewProps {
  filters: ExploreFilters;
  /** Already filtered on the server. */
  trending: ExploreItem[];
  quickSessions: QuickSession[];
}

/** Explore page UI. Server component; only the filters form and the reveal observer hydrate. */
export default function ExploreView({ filters, trending, quickSessions }: ExploreViewProps) {
  return (
    <>
      <Explore filters={filters} />
      <Trending items={trending} />
      <QuickSessions sessions={quickSessions} />
      <Coaches coaches={coaches} />
      <RevealObserver />
    </>
  );
}
