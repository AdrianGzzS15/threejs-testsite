import type { Metadata } from "next";
import { contentPages } from "@/lib/data/pages";
import ContentPage from "@/views/content-page";

const page = contentPages.accessibility;

export const metadata: Metadata = { title: `${page.title} — KINETIC`, description: page.description };

export default function Page() {
	return <ContentPage page={page} />;
}
