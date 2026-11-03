"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Select";
import { sortOptions, type ProgramSort } from "@/lib/data/programs";

/** "Sort by" control; the value lives in ?sort= and the server re-sorts. */
export function SortSelect({ sort }: { sort: ProgramSort }) {
  const router = useRouter();

  function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(window.location.search);
    if (event.target.value === "recommended") params.delete("sort");
    else params.set("sort", event.target.value);
    const query = params.toString();
    router.replace(query ? `/programs?${query}` : "/programs", { scroll: false });
  }

  return (
    <Select
      id="programs-sort"
      label="Sort by"
      options={sortOptions}
      fieldSize="sm"
      defaultValue={sort}
      onChange={onChange}
      className="w-[200px]"
      labelClassName="text-sm font-medium text-ink-500"
    />
  );
}
