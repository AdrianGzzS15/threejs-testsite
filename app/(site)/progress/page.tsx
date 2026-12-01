import type { Metadata } from "next";
import { parseRange } from "@/lib/progress/selectors";
import ProgressView from "@/views/progress";

// Block on searchParams, like the other filtered pages, instead of streaming behind <Suspense>.
export const instant = false;

export const metadata: Metadata = {
	title: "My Progress — KINETIC",
	description: "Sessions, volume, streaks and personal records from every workout you log.",
};

export default async function Page({ searchParams }: PageProps<"/progress">) {
	const { range } = await searchParams;
	return <ProgressView range={parseRange(range)} />;
}
