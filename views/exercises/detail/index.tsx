import type { Exercise } from "@/lib/types/exercise";
import { Hero } from "./sections/Hero";
import { Steps } from "./sections/Steps";
import { Cues } from "./sections/Cues";
import { Variations } from "./sections/Variations";
import { UsedIn } from "./sections/UsedIn";
import { MoreFor } from "./sections/MoreFor";

export default function ExerciseDetailView({
	exercise,
}: {
	exercise: Exercise;
}) {
	return (
		<>
			<Hero exercise={exercise} />
			<Steps exercise={exercise} />
			<Cues exercise={exercise} />
			<Variations exercise={exercise} />
			<UsedIn exercise={exercise} />
			<MoreFor exercise={exercise} />
		</>
	);
}
