import type { ExerciseQuery } from "@/lib/exercises/query";
import type { Exercise } from "@/lib/types/exercise";
import { Header } from "./sections/Header";

interface ExercisesViewProps {
	query: ExerciseQuery;
	results: Exercise[];
}

export default function ExercisesView({ query, results }: ExercisesViewProps) {




	return (
		<>
			<Header query={query} />
			{/* Temporary: replaced by the real results in Step 12. */}

			<p className="page-container pb-24 font-mono text-sm">
				{results.length}: {results.map((exercise) => exercise.name).join(", ")}
			</p>
		</>
	);
}
