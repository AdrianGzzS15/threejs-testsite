import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { getGuide } from "@/lib/data/guides";
import { getProgram } from "@/lib/data/programs";
import { getSession } from "@/lib/data/sessions";
import type { Coach } from "@/lib/types/content";
import { ProgramCard } from "@/views/programs/components/ProgramCard";

function CompactList({ id, title, items }: { id: string; title: string; items: { href: string; title: string; meta: string }[] }) {
	if (items.length === 0) return null;
	return (
		<section aria-labelledby={id} className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
			<h2 id={id} className="font-display text-[32px] font-bold tracking-[-0.025em]">
				{title}
			</h2>
			<ul className="flex flex-col">
				{items.map((item) => (
					<li key={item.href}>
						<Link href={item.href} className="group flex min-h-16 items-center justify-between gap-4 border-t border-ink-200 py-4">
							<span className="flex flex-col gap-1">
								<span className="text-lg font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline">{item.title}</span>
								<span className="font-mono text-xs text-ink-500">{item.meta}</span>
							</span>
							<Icon name="arrow-right" size={20} className="shrink-0" />
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}

/** §I.3 */
export default function CoachView({ coach }: { coach: Coach }) {
	const firstName = coach.name.split(" ")[0];
	const programs = coach.programs.flatMap((slug) => getProgram(slug) ?? []);
	const sessions = coach.sessions.flatMap((slug) => getSession(slug) ?? []);
	const guides = coach.guides.flatMap((slug) => getGuide(slug) ?? []);

	return (
		<>
			<section aria-labelledby="coach-name" className="page-container flex flex-wrap items-end gap-12 pb-24 pt-16">
				<ImageSlot
					alt={coach.portrait.alt}
					src={coach.portrait.src}
					tone={coach.portrait.tone}
					caption="IMG · portrait"
					rounded="rounded-[28px]"
					priority
					sizes="(min-width: 1024px) 40vw, 100vw"
					className="aspect-[3/4] w-full max-w-[520px] flex-[1_1_320px]"
				/>
				<div className="flex min-w-0 flex-[999_1_480px] flex-col gap-6">
					<p className="eyebrow text-ink-500">Coach</p>
					<h1 id="coach-name" className="font-display text-[clamp(56px,8vw,128px)] font-extrabold leading-[0.88] tracking-[-0.055em]">
						{coach.name}
					</h1>
					<p className="text-xl font-semibold">{coach.focus}</p>
					<p className="max-w-[52ch] text-[19px] leading-[1.6] text-ink-500">{coach.bio}</p>
					<ul aria-label="Specialties" className="flex flex-wrap gap-2">
						{coach.specialties.map((s) => (
							<li key={s}>
								<Badge variant="level">{s}</Badge>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section data-theme="dark" aria-label={`A note from ${firstName}`} className="bg-ink-950 text-white">
				<div className="page-container py-24">
					<blockquote className="max-w-[24ch] font-display text-[clamp(32px,4vw,56px)] font-bold leading-[1.1] tracking-[-0.03em]">
						<p>“{coach.quote}”</p>
					</blockquote>
				</div>
			</section>

			{programs.length > 0 && (
				<section aria-labelledby="coach-programs" className="page-container flex flex-col gap-8 pt-24">
					<h2 id="coach-programs" className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.035em]">
						Programs by {firstName}
					</h2>
					<ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
						{programs.map((program) => (
							<li key={program.slug}>
								<ProgramCard program={program} />
							</li>
						))}
					</ul>
				</section>
			)}

			<div className="page-container flex flex-wrap gap-12 py-24">
				<CompactList
					id="coach-sessions"
					title="Sessions"
					items={sessions.map((s) => ({ href: `/sessions/${s.slug}`, title: s.title, meta: `${s.minutes} MIN · ${s.equipment.toUpperCase()}` }))}
				/>
				<CompactList
					id="coach-guides"
					title="Guides"
					items={guides.map((g) => ({ href: `/guides/${g.slug}`, title: g.title, meta: `${g.readMin} MIN READ` }))}
				/>
			</div>
		</>
	);
}
