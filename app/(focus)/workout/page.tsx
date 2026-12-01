import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { parseSessionParams } from "@/lib/sessions/params";
import { needsClientState, resolveSession } from "@/lib/sessions/resolve";

import PlayerView from "@/views/workout";

// Block on searchParams, like the library page, instead of streaming behind <Suspense>.
export const instant = false;

export const metadata: Metadata = {
	title: "Workout — KINETIC",
	robots: { index: false },
};

export default async function Page({ searchParams }: PageProps<"/workout">) {
	const source = parseSessionParams(await searchParams);
	if (!source) notFound();

	const serverSession = needsClientState(source)
		? null
		: (resolveSession(source) ?? notFound());

	return <PlayerView source={source} serverSession={serverSession} />;
}