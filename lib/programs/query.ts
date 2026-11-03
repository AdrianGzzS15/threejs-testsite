import {
	type DisciplineFilter,
	type Program,
	disciplineTabs,
	sortOptions,
	newestSlugs,
	type ProgramSort,
} from "@/lib/data/programs";

type ParamValue = string | string[] | undefined;

export function parseDiscipline(value: ParamValue): DisciplineFilter {
	return disciplineTabs.find((tab) => tab.toLowerCase() === value) ?? "All";
}

export function countByDiscipline(
	list: Program[],
): Record<DisciplineFilter, number> {
	const counts: Record<DisciplineFilter, number> = {
		All: list.length,
		Strength: 0,
		Hybrid: 0,
		Running: 0,
		Mobility: 0,
	};
	for (const program of list) {
		counts[program.discipline]++;
	}
	return counts;
}

export function parseSort(value: ParamValue): ProgramSort {
	return (
		sortOptions.find((option) => option.value === value)?.value ?? "recommended"
	);
}

export function filterPrograms(
	list: Program[],
	discipline: DisciplineFilter,
): Program[] {
	return discipline === "All"
		? list
		: list.filter((program) => program.discipline === discipline);
}

export function sortPrograms(list: Program[], sort: ProgramSort): Program[] {
	switch (sort) {
		case "recommended":
			return list;
		case "shortest":
			return [...list].sort((a, b) => a.weeks - b.weeks);
		case "newest": {
			const rank = (program: Program) => {
				const index = newestSlugs.indexOf(program.slug);
				return index === -1 ? newestSlugs.length : index;
			};
			return [...list].sort((a, b) => rank(a) - rank(b));
		}
	}
}

function parseWholeNumber(value: ParamValue): number {
	return typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
}

/** 1-based week from `?week=`. Anything invalid falls back to week 3. */
export function parseWeek(value: ParamValue, weeks: number): number {
	const week = parseWholeNumber(value);
	return week >= 1 && week <= weeks ? week : 3;
}

/** 0-based day from `?day=`. Anything invalid falls back to the first day. */
export function parseDay(value: ParamValue): number {
	const day = parseWholeNumber(value);
	return day >= 0 && day <= 6 ? day : 0;
}
