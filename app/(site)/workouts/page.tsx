import type { Metadata } from "next";
import WorkoutsView from "@/views/workouts";

export const metadata: Metadata = {
	title: "My workouts — KINETIC",
	description:
		"Build a session from the exercise library, set your sets and reps, then save it or start it.",
};

export default function Page() {
	return <WorkoutsView />;
}
