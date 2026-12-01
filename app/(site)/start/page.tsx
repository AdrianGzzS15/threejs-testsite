import type { Metadata } from "next";
import { parseStep } from "@/lib/profile/step";
import StartView from "@/views/start";

// Block on searchParams, like the other URL-driven pages, instead of streaming behind <Suspense>.
export const instant = false;

export const metadata: Metadata = {
	title: "Start free — KINETIC",
	description: "Three questions, one recommended program.",
};

export default async function Page({ searchParams }: PageProps<"/start">) {
	const { step } = await searchParams;
	return <StartView step={parseStep(step)} />;
}
