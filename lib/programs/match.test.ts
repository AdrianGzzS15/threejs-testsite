import { describe, expect, it } from "vitest";
import type { MatchAnswers } from "@/lib/data/programs";
import { matchProgram } from "./match";

const match = (answers: MatchAnswers) => matchProgram(answers).slug;

describe("matchProgram", () => {
  it.each<[string, MatchAnswers, string]>([
    ["move, default", { goal: "move", experience: "6-24-months", days: 4 }, "mobility-reset"],
    ["move, 3 days just starting", { goal: "move", experience: "just-starting", days: 3 }, "desk-athlete"],
    ["move, 4 days just starting", { goal: "move", experience: "just-starting", days: 4 }, "mobility-reset"],
    ["run, just starting", { goal: "run", experience: "just-starting", days: 3 }, "first-10k"],
    ["run, just starting beats 5 days", { goal: "run", experience: "just-starting", days: 5 }, "first-10k"],
    ["run, 5 days", { goal: "run", experience: "2-plus-years", days: 5 }, "hybrid-engine"],
    ["run, otherwise", { goal: "run", experience: "6-24-months", days: 4 }, "half-marathon-build"],
    ["strength, just starting", {goal: "stronger", experience:"just-starting" , days:3}, "foundation-strength"],
    ["strength, days 4", {goal: "stronger", experience:"2-plus-years" , days:4}, "power-and-speed"],
    ["strength, otherwise", {goal: "stronger", experience:"2-plus-years" , days:3}, "hypertrophy-block"],
  ])("%s", (_name, answers, expected) => {
    expect(match(answers)).toBe(expected);
  });
});
