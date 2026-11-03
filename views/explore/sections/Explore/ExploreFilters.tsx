"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import {
  equipmentOptions,
  goalOptions,
  lengthOptions,
  levelOptions,
  typeOptions,
  type ExploreFilters as Filters,
} from "@/lib/data/explore";
import { countActiveFilters, defaultFilters, parseFilters, toQueryString } from "@/lib/explore/filter";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Select } from "@/components/ui/Select";

const selects = [
  { key: "level", label: "Level", options: levelOptions },
  { key: "length", label: "Session length", options: lengthOptions },
  { key: "equipment", label: "Equipment", options: equipmentOptions },
  { key: "type", label: "Content type", options: typeOptions },
] as const;

/**
 * Search, goal chips and filter selects as one GET form to /explore, so it works
 * without JS. With JS, every change replaces the URL (without scrolling) and the
 * server re-renders the filtered sections; the UI updates optimistically meanwhile.
 */
export function ExploreFilters({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [current, setOptimistic] = useOptimistic(filters);

  // The search field is edited locally and committed on submit; resync when the URL changes.
  const [q, setQ] = useState(filters.q);
  const [committedQ, setCommittedQ] = useState(filters.q);
  if (filters.q !== committedQ) {
    setCommittedQ(filters.q);
    setQ(filters.q);
  }

  /** Like a no-JS submit, every change carries the search text as currently typed. */
  const apply = (patch: Partial<Record<keyof Filters, string>>) => {
    const next = parseFilters({ ...current, q, ...patch });
    const qs = toQueryString(next);
    startTransition(() => {
      setOptimistic(next);
      router.replace(qs ? `/explore?${qs}` : "/explore", { scroll: false });
    });
  };

  const goalLabel = goalOptions.find((o) => o.value === current.goal)?.label;
  const activeCount = countActiveFilters(current);

  return (
    <form
      role="search"
      action="/explore"
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        apply({});
      }}
      className="flex flex-col gap-10"
    >
      <div className="flex flex-col gap-3">
        <label htmlFor="explore-q" className="text-sm font-medium text-ink-600">
          Search KINETIC
        </label>
        <div className="flex min-h-[68px] items-center gap-3 rounded-full border border-ink-150 bg-ink-50 pl-6 pr-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-ink-950">
          <Icon name="search" size={22} className="shrink-0 text-ink-950" />
          <input
            id="explore-q"
            name="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Try “kettlebell”, “10 minutes”, or “hamstrings”"
            autoComplete="off"
            className="h-12 min-w-0 flex-1 bg-transparent text-lg text-ink-950 outline-none placeholder:text-ink-500"
          />
          <Button type="submit" intent="primary" tone="light" className="h-12 max-sm:w-12 max-sm:px-0">
            <Icon name="search" size={20} className="sm:hidden" />
            <span className="max-sm:sr-only">Search</span>
          </Button>
        </div>
      </div>

      {/* Without JS a chip submits its own goal after this one, and the last value wins. */}
      <input type="hidden" name="goal" value={current.goal} />
      <div role="group" aria-label="Goal" className="flex flex-wrap gap-2">
        {goalOptions.map((goal) => (
          <Chip
            key={goal.value}
            type="submit"
            name="goal"
            value={goal.value}
            pressed={current.goal === goal.value}
            onClick={(e) => {
              e.preventDefault();
              apply({ goal: goal.value });
            }}
          >
            {goal.label}
          </Chip>
        ))}
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end gap-3 border-t border-ink-150 pt-5">
          {selects.map(({ key, label, options }) => (
            <Select
              key={key}
              id={`explore-${key}`}
              name={key}
              label={label}
              options={options}
              value={current[key]}
              onChange={(e) => apply({ [key]: e.target.value })}
              className="flex-[1_1_180px]"
              labelClassName="font-mono text-xs uppercase tracking-[0.08em] text-ink-500"
            />
          ))}
          <noscript>
            <Button type="submit" intent="secondary" tone="light" className="h-12">
              Apply filters
            </Button>
          </noscript>
          <Link
            href="/explore"
            scroll={false}
            onClick={(e) => {
              e.preventDefault();
              setQ("");
              apply(defaultFilters);
            }}
            className="inline-flex h-12 items-center rounded-full px-3 text-[15px] font-semibold text-ink-950 underline underline-offset-4 transition-colors duration-150 hover:bg-ink-100"
          >
            Clear all
          </Link>
        </div>

        <p aria-live="polite" className="text-sm text-ink-500">
          Showing results for <strong className="font-semibold text-ink-950">{goalLabel}</strong>
          {activeCount > 0 && ` · ${activeCount} ${activeCount === 1 ? "filter" : "filters"}`}
        </p>
      </div>
    </form>
  );
}
