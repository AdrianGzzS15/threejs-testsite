import type { Coach } from "@/lib/data/explore";
import { CoachCard } from "./CoachCard";

/** "Train with a coach". Not affected by the filters. */
export function Coaches({ coaches }: { coaches: Coach[] }) {
  return (
    <section aria-labelledby="coach-title" className="page-container">
      <div className="flex flex-col gap-8 border-t border-ink-150 pb-36 pt-24">
        <h2 id="coach-title" className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.035em]">
          Train with a coach
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
          {coaches.map((coach, i) => (
            <li
              key={coach.slug}
              data-reveal=""
              style={{ "--reveal-index": i } as React.CSSProperties}
              className="flex flex-col gap-4"
            >
              <CoachCard coach={coach} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
