import type { Metadata } from "next";
import WorkoutSessionView from "@/views/workout";

// Block on searchParams, like the library page, instead of streaming behind <Suspense>.
export const instant = false;

export const metadata: Metadata = {
	title: "Workout — KINETIC",
	robots: { index: false },
};

export default async function Page({ searchParams }: PageProps<"/workout">) {
	const params = await searchParams;
	const workoutId =
		typeof params.workout === "string" ? params.workout : undefined;

	return (
		<WorkoutSessionView workoutId={workoutId} draft={params.draft === "1"} />
	);
}
