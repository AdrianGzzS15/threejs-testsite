import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllGuideSlugs, getGuide } from "@/lib/data/guides";
import GuideView from "@/views/guides";

export function generateStaticParams() {
	return getAllGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
	const guide = getGuide((await params).slug);
	if (!guide) return {};
	return { title: `${guide.title} — KINETIC Guides`, description: guide.dek };
}

export default async function Page({ params }: PageProps<"/guides/[slug]">) {
	const guide = getGuide((await params).slug);
	if (!guide) notFound();
	return <GuideView guide={guide} />;
}
