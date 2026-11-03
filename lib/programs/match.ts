import {
	getProgram,
	type MatchAnswers,
	type Program,
	daysOptions,
	defaultMatchAnswers,
	experienceOptions,
	goalOptions,
	type DaysPerWeek,
} from "@/lib/data/programs";
import type { Option } from "@/lib/data/explore";
/** Looks up a slug that must exist; a typo throws in tests instead of rendering nothing. */
function pick(slug: string): Program {
	const program = getProgram(slug);
	if (!program) throw new Error(`Unknown program slug: ${slug}`);
	return program;
}

/** Appendix E rules. Order matters: the first matching rule wins. */
export function matchProgram({
	experience,
	days,
	goal,
}: MatchAnswers): Program {
	if (goal === "move") {
		return pick(
			days === 3 && experience === "just-starting"
				? "desk-athlete"
				: "mobility-reset",
		);
	}

	if (goal === "run") {
		if (experience === "just-starting") return pick("first-10k");
		if (days === 5) return pick("hybrid-engine");
		return pick("half-marathon-build");
	}

	//  goal === "stronger"

	if (experience === "just-starting") return pick("foundation-strength");
	if (days >= 4 && experience === "2-plus-years")
		return pick("power-and-speed");
	return pick("hypertrophy-block");
}

function pickOption<T extends string>(
	options: Option<T>[],
	value: FormDataEntryValue | null,
	fallback: T,
): T {
	return options.find((option) => option.value === value)?.value ?? fallback;
}

/** Form fields → MatchAnswers; anything unexpected falls back to the defaults. */
export function parseMatchAnswers(form: FormData): MatchAnswers {
	return {
		experience: pickOption(
			experienceOptions,
			form.get("experience"),
			defaultMatchAnswers.experience,
		),
		days: Number(
			pickOption(daysOptions, form.get("days"), `${defaultMatchAnswers.days}`),
		) as DaysPerWeek,
		goal: pickOption(goalOptions, form.get("goal"), defaultMatchAnswers.goal),
	};
}
