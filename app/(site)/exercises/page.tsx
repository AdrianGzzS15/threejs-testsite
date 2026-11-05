import type { Metadata } from "next";
import { exercises } from "@/lib/data/exercises";
import {
	filterExercises,
	parseExerciseParams,
	sortExercises,
} from "@/lib/exercises/query";
import ExercisesView from "@/views/exercises";


// Block on searchParams instead of streaming behind <Suspense>: filtered
// results must render with JS disabled, same as /programs and /explore.
export const instant = false;

export const metadata: Metadata = {
	title: "Exercises — KINETIC",
	description:
		"Search and filter the KINETIC exercise library by category, muscle group, equipment and level.",
};

export default async function Page({ searchParams }: PageProps<"/exercises">) {
	const query = parseExerciseParams(await searchParams);
	const results = sortExercises(filterExercises(exercises, query), query.sort);

	return <ExercisesView query={query} results={results} />;
}
