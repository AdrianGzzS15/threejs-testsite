import type { DisciplineFilter, Program, ProgramSort } from "@/lib/data/programs";
import { ProgramCard } from "../../components/ProgramCard";
import { DisciplineTabs } from "../../components/DisciplineTabs";
import { SortSelect } from "../../components/SortSelect";

interface AllProgramsProps {
  programs: Program[];
  discipline: DisciplineFilter;
  sort: ProgramSort;
    counts: Record<DisciplineFilter,number>
}

/** Tabs, sort and grid. The grid is the tabpanel for the selected discipline. */
export function AllPrograms({ programs, discipline, sort, counts}: AllProgramsProps) {
  return (
    <section aria-labelledby="all-programs-title" className="page-container flex flex-col gap-10 pb-24 pt-[120px]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2
          id="all-programs-title"
          className="font-display text-[clamp(40px,4.5vw,64px)] font-extrabold leading-none tracking-[-0.04em]"
        >
          All programs
        </h2>
        <SortSelect sort={sort}/>
      </div>

  
     <DisciplineTabs selected={discipline} counts={counts}/>

      <div id="programs-panel" role="tabpanel" aria-labelledby={`tab-${discipline.toLowerCase()}`}>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-x-6 gap-y-8">
          {programs.map((program, index) => (
            <li key={program.slug} data-reveal="" style={{ "--reveal-index": index % 3 } as React.CSSProperties}>
              <ProgramCard program={program} />
            </li>
          ))}
        </ul>
      </div>

    </section>
  );
}
