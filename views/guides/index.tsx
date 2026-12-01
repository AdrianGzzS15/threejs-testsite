import Link from "next/link";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Icon } from "@/components/ui/Icon";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { getCoach } from "@/lib/data/coaches";
import { getGuide } from "@/lib/data/guides";
import { getProgram } from "@/lib/data/programs";
import type { Guide } from "@/lib/types/content";
import { ProgramCard } from "@/views/programs/components/ProgramCard";
import { GuideToc } from "./GuideToc";

const anchor = (heading: string) =>
	heading
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

/** §I.2 */
export default function GuideView({ guide }: { guide: Guide }) {
	const author = getCoach(guide.author);
	const sections = guide.sections.map((s) => ({ ...s, id: anchor(s.heading) }));
	const relatedGuides = guide.related.flatMap((slug) => getGuide(slug) ?? []);
	const relatedPrograms = guide.related.flatMap((slug) => getProgram(slug) ?? []);

	return (
		<>
			<div data-theme="dark" className="bg-ink-950 text-white">
				<div className="page-container py-4">
					<Breadcrumb items={[{ label: "Explore", href: "/explore" }, { label: "Guides" }, { label: guide.title }]} />
				</div>
			</div>

			<article aria-labelledby="guide-title">
				<header className="page-container flex flex-col gap-6 pt-16">
					<p className="eyebrow text-ink-500">Guide · {guide.readMin} min read</p>
					<h1
						id="guide-title"
						className="max-w-[18ch] font-display text-[clamp(44px,6vw,88px)] font-extrabold leading-[0.95] tracking-[-0.045em]"
					>
						{guide.title}
					</h1>
					<p className="max-w-[56ch] text-[20px] leading-[1.5] text-ink-500">{guide.dek}</p>
					{author && (
						<div className="flex items-center gap-3">
							<ImageSlot alt={author.portrait.alt} tone={author.portrait.tone} rounded="rounded-full" className="size-10 shrink-0" />
							<p className="text-[15px]">
								By{" "}
								<Link href={`/coaches/${author.slug}`} className="font-semibold underline underline-offset-4 hover:no-underline">
									{author.name}
								</Link>
							</p>
						</div>
					)}
					<ImageSlot alt={`${guide.title}: hero photo`} tone="#DEDEDE" caption="IMG · guide" rounded="rounded-[28px]" className="mt-4 aspect-video" />
				</header>

				<div className="page-container flex flex-wrap items-start gap-x-16 gap-y-10 py-16">
					<div className="min-w-0 flex-[1_1_220px] lg:max-w-[260px]">
						<GuideToc items={sections.map(({ id, heading }) => ({ id, heading }))} />
					</div>
					<div className="flex min-w-0 max-w-[68ch] flex-[999_1_480px] flex-col gap-12">
						{sections.map((section) => (
							<section key={section.id} aria-labelledby={section.id} className="flex flex-col gap-5">
								<h2 id={section.id} className="scroll-mt-24 font-display text-[32px] font-bold leading-tight tracking-[-0.025em]">
									{section.heading}
								</h2>
								{section.body.map((p) => (
									<p key={p} className="text-[18px] leading-[1.7] text-ink-700">
										{p}
									</p>
								))}
							</section>
						))}
					</div>
				</div>
			</article>

			{(relatedGuides.length > 0 || relatedPrograms.length > 0) && (
				<section aria-labelledby="related-title" className="page-container flex flex-col gap-8 pb-24">
					<h2 id="related-title" className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.035em]">
						Related
					</h2>
					<ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
						{relatedGuides.map((g) => (
							<li key={g.slug}>
								<Link
									href={`/guides/${g.slug}`}
									className="group flex h-full min-h-60 flex-col justify-between gap-8 rounded-[22px] border border-ink-200 p-6 transition-colors duration-200 hover:border-ink-950"
								>
									<p className="eyebrow text-ink-500">Guide · {g.readMin} min read</p>
									<div className="flex items-end justify-between gap-4">
										<h3 className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.025em]">{g.title}</h3>
										<Icon name="arrow-right" size={22} className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
									</div>
								</Link>
							</li>
						))}
						{relatedPrograms.map((program) => (
							<li key={program.slug}>
								<ProgramCard program={program} />
							</li>
						))}
					</ul>
				</section>
			)}
		</>
	);
}
