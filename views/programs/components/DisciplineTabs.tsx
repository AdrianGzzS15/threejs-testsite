"use client";

import { useRouter } from "next/navigation";
import { cx } from "class-variance-authority";
import { disciplineTabs, type DisciplineFilter } from "@/lib/data/programs";
import { useRef } from "react";


interface DisciplineTabsProps {
  selected: DisciplineFilter;
  counts: Record<DisciplineFilter, number>;
}

/** Tablist for the grid. Selection lives in ?discipline=, so the server does the filtering. */
export function DisciplineTabs({ selected, counts }: DisciplineTabsProps) {
  const router = useRouter();

  function select(tab: DisciplineFilter) {
    const params = new URLSearchParams(window.location.search);
    if (tab === "All") params.delete("discipline");
    else params.set("discipline", tab.toLowerCase());
    const query = params.toString();
    router.replace(query ? `/programs?${query}` : "/programs", { scroll: false });
  }

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: React.KeyboardEvent, index:number){
    const last = disciplineTabs.length - 1;
    let next: number;
    switch (event.key){
      case "ArrowRight":
          next = index === last ? 0 : index + 1;
          break;
      case "ArrowLeft":
          next = index === 0 ? last : index - 1;
          break;
      case "Home":
          next = 0;
          break
      case "End":
          next = last;
          break
      default:
        return;
    }
    event.preventDefault();
    tabRefs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-label="Disciplines" className="flex overflow-x-auto border-b border-ink-200">
      {disciplineTabs.map((tab, index) => {
        const isSelected = tab === selected;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`tab-${tab.toLowerCase()}`}
            aria-selected={isSelected}
            aria-controls="programs-panel"
            onClick={() => select(tab)}
            className={cx(
              "flex h-[52px] shrink-0 items-center gap-2 px-[18px] text-base transition-colors focus-visible:outline-offset-[-3px]",
              isSelected
                ? "font-semibold text-ink-950 shadow-[inset_0_-2px_0_var(--color-ink-950)]"
                : "font-medium text-ink-450 hover:text-ink-950",
            )}
            ref={
              (el) => {
                tabRefs.current[index] = el;
              }
            }
            tabIndex={isSelected ? 0 : -1}
            onKeyDown={(event) => onKeyDown(event,index)}
          >
            {tab}
            <span className="font-mono text-xs">{counts[tab]}</span>
          </button>
        );
      })}
    </div>
  );
}
