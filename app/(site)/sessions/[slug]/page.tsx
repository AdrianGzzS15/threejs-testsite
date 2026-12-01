import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllSessionSlugs, getSession } from "@/lib/data/sessions";
import SessionView from "@/views/sessions";

export function generateStaticParams() {
	return getAllSessionSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/sessions/[slug]">): Promise<Metadata> {
	const session = getSession((await params).slug);
	if (!session) return {};
	return { title: `${session.title} — KINETIC Sessions`, description: session.summary };
}

export default async function Page({ params }: PageProps<"/sessions/[slug]">) {
	const session = getSession((await params).slug);
	if (!session) notFound();
	return <SessionView session={session} />;
}
