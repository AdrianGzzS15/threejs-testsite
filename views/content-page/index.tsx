import type { ContentPageData } from "@/lib/data/pages";

const formatDate = (iso: string) =>
	new Date(`${iso}T00:00`).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });

/** §K template for the static pages. */
export default function ContentPage({ page }: { page: ContentPageData }) {
	return (
		<article aria-labelledby="page-title" className="page-container flex flex-col gap-12 pb-24 pt-24">
			<header className="flex flex-col gap-6">
				<p className="eyebrow text-ink-500">{page.eyebrow}</p>
				<h1 id="page-title" className="font-display text-[clamp(48px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]">
					{page.title}
				</h1>
				<p className="font-mono text-[13px] text-ink-500">
					Last updated <time dateTime={page.updated}>{formatDate(page.updated)}</time>
				</p>
			</header>
			<div className="flex max-w-[68ch] flex-col gap-10">
				<p className="text-[20px] leading-[1.6]">{page.intro}</p>
				{page.sections.map((section) => (
					<section key={section.heading} className="flex flex-col gap-4">
						<h2 className="font-display text-[32px] font-bold leading-tight tracking-[-0.025em]">{section.heading}</h2>
						{section.body.map((p) => (
							<p key={p} className="text-[18px] leading-[1.7] text-ink-700">
								{p}
							</p>
						))}
					</section>
				))}
			</div>
		</article>
	);
}
