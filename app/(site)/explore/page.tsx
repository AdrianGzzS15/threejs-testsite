import type { Metadata } from "next";
import { quickSessions, trending } from "@/lib/data/explore";
import { filterItems, parseFilters } from "@/lib/explore/filter";
import ExploreView from "@/views/explore";

// Block on searchParams instead of streaming behind <Suspense>: streamed content is
// revealed by inline scripts, and filtered results must render with JS disabled.
export const instant = false;

export const metadata: Metadata = {
  title: "Explore — KINETIC",
  description: "Programs, single sessions, coaches and guides — filtered to the way you like to train.",
};

export default async function Page({ searchParams }: PageProps<"/explore">) {
  const filters = parseFilters(await searchParams);

  return (
    <ExploreView
      filters={filters}
      trending={filterItems(trending, filters)}
      quickSessions={filterItems(quickSessions, filters)}
    />
  );
}
