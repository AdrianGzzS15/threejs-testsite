import Link from "next/link";
import type { QuickSession } from "@/lib/data/explore";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClearFilters } from "../ClearFilters";
import { QuickSessionCard } from "./QuickSessionCard";

/** "Short on time": already-filtered quick sessions. */
export function QuickSessions({ sessions }: { sessions: QuickSession[] }) {
  return (
    <section aria-labelledby="quick-title" className="page-container">
      <div className="flex flex-col gap-8 border-t border-ink-150 py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="quick-title" className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.035em]">
            Short on time
          </h2>
          <Link
            href="/exercises?length=under-20"
            className="inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-[5px]"
          >
            See all quick sessions
          </Link>
        </div>

        {sessions.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
            {sessions.map((session, i) => (
              <li key={session.id} data-reveal="" style={{ "--reveal-index": i } as React.CSSProperties}>
                <QuickSessionCard session={session} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No quick sessions match these filters.">
            <ClearFilters />
          </EmptyState>
        )}
      </div>
    </section>
  );
}
