import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCoachSlugs, getCoach } from "@/lib/data/coaches";
import CoachView from "@/views/coaches";

export function generateStaticParams() {
	return getAllCoachSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/coaches/[slug]">): Promise<Metadata> {
	const coach = getCoach((await params).slug);
	if (!coach) return {};
	return { title: `Coach ${coach.name} — KINETIC`, description: coach.bio };
}

export default async function Page({ params }: PageProps<"/coaches/[slug]">) {
	const coach = getCoach((await params).slug);
	if (!coach) notFound();
	return <CoachView coach={coach} />;
}
