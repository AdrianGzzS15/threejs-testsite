import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllExerciseSlugs, getExercise } from "@/lib/data/exercises";
import ExerciseDetailView from "@/views/exercises/detail";


export function generateStaticParams() {
	return getAllExerciseSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
	params,
}: PageProps<"/exercises/[slug]">): Promise<Metadata> {
	const { slug } = await params;
	const exercise = getExercise(slug);
	if (!exercise) return {};

	return {
		title: `${exercise.name} — how to do it | KINETIC`,
		description: exercise.summary,
	};
}

export default async function Page({ params }: PageProps<"/exercises/[slug]">) {
	const { slug } = await params;
	const exercise = getExercise(slug);
	if (!exercise) notFound();

	return <ExerciseDetailView exercise={exercise} />;
}
