import {
  equipmentOptions,
  goalOptions,
  lengthOptions,
  levelOptions,
  typeOptions,
  type Equipment,
  type ExploreFilters,
  type ExploreItem,
  type Option,
} from "@/lib/data/explore";

export const defaultFilters: ExploreFilters = {
  q: "",
  goal: "all",
  level: "any",
  length: "any",
  equipment: "any",
  type: "any",
};

/** The select-backed filters (everything except `q` and `goal`). */
export const selectKeys = ["level", "length", "equipment", "type"] as const;

type RawParams = Record<string, string | string[] | undefined>;

/**
 * A no-JS chip click submits both the hidden current goal and the chip's own
 * value, in that order, so the last value wins.
 */
function last(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[value.length - 1] : value;
}

function pick<T extends string>(options: Option<T>[], value: string | undefined, fallback: T): T {
  return options.find((o) => o.value === value)?.value ?? fallback;
}

/** Reads filters from URL search params. Unknown or missing values fall back to defaults. */
export function parseFilters(params: RawParams): ExploreFilters {
  return {
    q: (last(params.q) ?? "").trim().slice(0, 100),
    goal: pick(goalOptions, last(params.goal), defaultFilters.goal),
    level: pick(levelOptions, last(params.level), defaultFilters.level),
    length: pick(lengthOptions, last(params.length), defaultFilters.length),
    equipment: pick(equipmentOptions, last(params.equipment), defaultFilters.equipment),
    type: pick(typeOptions, last(params.type), defaultFilters.type),
  };
}

/** Serialises filters to a query string, leaving defaults out so URLs stay short. */
export function toQueryString(filters: ExploreFilters) {
  const params = new URLSearchParams();
  for (const key of Object.keys(defaultFilters) as (keyof ExploreFilters)[]) {
    const value = filters[key];
    if (value && value !== defaultFilters[key]) params.set(key, value);
  }
  return params.toString();
}

/** Number of select filters moved off their default value. */
export function countActiveFilters(filters: ExploreFilters) {
  return selectKeys.filter((key) => filters[key] !== defaultFilters[key]).length;
}

/** What each equipment choice makes available. "any" (Full gym) allows everything. */
const allowedEquipment: Record<Exclude<ExploreFilters["equipment"], "any">, Equipment[]> = {
  "Full gym": ["Full gym", "Dumbbells only", "Kettlebell", "No equipment"],
  "Dumbbells only": ["Dumbbells only", "No equipment"],
  Kettlebell: ["Kettlebell", "No equipment"],
  "No equipment": ["No equipment"],
};

function matchesLength(minutes: number, length: ExploreFilters["length"]) {
  switch (length) {
    case "under-20":
      return minutes < 20;
    case "20-40":
      return minutes >= 20 && minutes <= 40;
    case "40-plus":
      return minutes > 40;
    default:
      return true;
  }
}

function matchesQuery(item: ExploreItem, q: string) {
  if (!q) return true;
  const haystack = [item.title, item.kind, item.meta, item.coach ?? "", `${item.minutes} minutes`]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((term) => haystack.includes(term));
}

/** Pure filter used for Trending and Short on time. Coaches are never filtered. */
export function filterItems<T extends ExploreItem>(items: T[], filters: ExploreFilters): T[] {
  return items.filter(
    (item) =>
      matchesQuery(item, filters.q) &&
      (filters.goal === "all" || item.goals.includes(filters.goal)) &&
      // "All levels" content suits whichever level is picked.
      (filters.level === "any" || item.level === filters.level || item.level === "All levels") &&
      matchesLength(item.minutes, filters.length) &&
      (filters.equipment === "any" || allowedEquipment[filters.equipment].includes(item.equipment)) &&
      (filters.type === "any" || item.type === filters.type),
  );
}
