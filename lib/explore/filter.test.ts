import { describe, expect, it } from "vitest";
import { quickSessions, trending, type ExploreFilters } from "@/lib/data/explore";
import {
  countActiveFilters,
  defaultFilters,
  filterItems,
  parseFilters,
  toQueryString,
} from "./filter";

const all = [...trending, ...quickSessions];
const ids = (filters: Partial<ExploreFilters>) =>
  filterItems(all, { ...defaultFilters, ...filters }).map((item) => item.id);

describe("filterItems", () => {
  it("returns everything with default filters", () => {
    expect(ids({})).toHaveLength(all.length);
  });

  it("filters by goal", () => {
    expect(ids({ goal: "mobility" })).toEqual(["morning-mobility"]);
    expect(ids({ goal: "endurance" })).toEqual(["engine-builder", "single-leg-runners", "treadmill-hills"]);
  });

  it("filters by level, keeping All levels content", () => {
    expect(ids({ level: "Beginner" })).toEqual([
      "first-working-weight",
      "single-leg-runners",
      "deload-week",
      "morning-mobility",
      "core-anti-rotation",
    ]);
    expect(ids({ level: "Advanced" })).not.toContain("one-bell-six-weeks");
  });

  it("filters by session length", () => {
    expect(ids({ length: "under-20" })).toEqual([
      "first-working-weight",
      "deload-week",
      "morning-mobility",
      "kettlebell-emom",
      "core-anti-rotation",
      "treadmill-hills",
    ]);
    expect(ids({ length: "20-40" })).toEqual(["one-bell-six-weeks", "engine-builder", "single-leg-runners"]);
    expect(ids({ length: "40-plus" })).toEqual([]);
  });

  it("filters by available equipment", () => {
    expect(ids({ equipment: "No equipment" })).toEqual(["first-working-weight", "deload-week", "morning-mobility"]);
    expect(ids({ equipment: "Kettlebell" })).toEqual([
      "one-bell-six-weeks",
      "first-working-weight",
      "deload-week",
      "morning-mobility",
      "kettlebell-emom",
    ]);
  });

  it("filters by content type", () => {
    expect(ids({ type: "Programs" })).toEqual(["one-bell-six-weeks"]);
    expect(ids({ type: "Guides" })).toEqual(["first-working-weight", "deload-week"]);
  });

  it("combines filters", () => {
    expect(ids({ goal: "strength", equipment: "Kettlebell", type: "Single workouts" })).toEqual(["kettlebell-emom"]);
    expect(ids({ goal: "lean", level: "Intermediate", length: "under-20" })).toEqual([
      "kettlebell-emom",
      "treadmill-hills",
    ]);
  });

  it("matches q case-insensitively against title, kind, meta and coach", () => {
    expect(ids({ q: "KETTLEBELL" })).toEqual(["one-bell-six-weeks", "kettlebell-emom"]);
    expect(ids({ q: "rosa lindqvist" })).toEqual(["one-bell-six-weeks"]);
    expect(ids({ q: "rower" })).toEqual(["engine-builder"]);
    expect(ids({ q: "guide" })).toEqual(["first-working-weight", "deload-week"]);
    expect(ids({ q: "10 minutes" })).toEqual(["morning-mobility"]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(ids({ q: "hamstrings" })).toEqual([]);
    expect(ids({ type: "Programs", equipment: "No equipment" })).toEqual([]);
  });
});

describe("URL state", () => {
  it("parses params and falls back on unknown values", () => {
    expect(parseFilters({ q: "  row ", goal: "lean", level: "Expert", length: "under-20" })).toEqual({
      ...defaultFilters,
      q: "row",
      goal: "lean",
      length: "under-20",
    });
  });

  it("takes the last value when a param repeats (no-JS chip submit)", () => {
    expect(parseFilters({ goal: ["all", "mobility"] }).goal).toBe("mobility");
  });

  it("round-trips through the query string, omitting defaults", () => {
    const filters: ExploreFilters = { ...defaultFilters, q: "bell", equipment: "Kettlebell" };
    const qs = toQueryString(filters);
    expect(qs).toBe("q=bell&equipment=Kettlebell");
    expect(parseFilters(Object.fromEntries(new URLSearchParams(qs)))).toEqual(filters);
    expect(toQueryString(defaultFilters)).toBe("");
  });

  it("counts select filters off their default", () => {
    expect(countActiveFilters({ ...defaultFilters, q: "x", goal: "lean" })).toBe(0);
    expect(countActiveFilters({ ...defaultFilters, level: "Beginner", type: "Guides" })).toBe(2);
  });
});
