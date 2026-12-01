import type { Metadata } from "next";
import Link from "next/link";
import SiteLayout from "@/layout";

export const metadata: Metadata = { title: "Page not found — KINETIC" };

const LINKS = [
	{ label: "Home", href: "/" },
	{ label: "Programs", href: "/programs" },
	{ label: "Exercises", href: "/exercises" },
];

/** Root 404 for unmatched URLs. It sits outside the route groups, so it brings its own site chrome. */
export default function NotFound() {
	return (
		<SiteLayout navTone="light" footer="compact">
			<section aria-labelledby="not-found-title" className="page-container flex min-h-[60vh] flex-col items-start justify-center gap-6 py-24">
				<p className="eyebrow text-ink-500">404</p>
				<h1 id="not-found-title" className="font-display text-[clamp(52px,9vw,144px)] font-extrabold leading-[0.86] tracking-[-0.055em]">
					Lost the plot.
				</h1>
				<p className="text-[19px] text-ink-500">That page doesn&apos;t exist.</p>
				<nav aria-label="Suggested pages">
					<ul className="flex flex-wrap gap-x-6">
						{LINKS.map((link) => (
							<li key={link.href}>
								<Link href={link.href} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline">
									{link.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			</section>
		</SiteLayout>
	);
}
