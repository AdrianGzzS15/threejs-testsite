import { featuredProgram as fp } from "@/lib/data/programs";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ImageSlot } from "@/components/ui/ImageSlot";

/** Dark full-width band for the featured program. */
export function Featured() {
	return (
		<section
			data-theme="dark"
			aria-labelledby="featured-title"
			className="bg-ink-950 text-white"
		>
			<div className="page-container flex flex-wrap gap-8 py-8">
				<ImageSlot
					alt={fp.image.alt}
					tone={fp.image.tone}
					caption={fp.image.caption}
					rounded="rounded-[24px]"
					sizes="(min-width: 1024px) 50vw, 100vw"
					className="min-h-[560px] flex-[1_1_480px]"
				/>

				<div className="flex flex-[1_1_440px] flex-col gap-7 px-4 py-8">
					<div className="flex flex-wrap gap-2">
						<Badge variant="solid" tone="dark">
							{fp.badges.highlight}
						</Badge>
						<Badge variant="outline" tone="dark">
							{fp.badges.level}
						</Badge>
					</div>

					<h2
						id="featured-title"
						className="font-display text-[clamp(48px,5.5vw,80px)] font-extrabold leading-[0.92] tracking-[-0.045em]"
					>
						{fp.name}
					</h2>
					<p className="max-w-[46ch] text-lg leading-[1.6] text-ink-300">
						{fp.description}
					</p>

					<dl className="grid grid-cols-2 gap-px border-y border-ink-700 bg-ink-700 sm:grid-cols-4">
						{fp.stats.map((stat) => (
							<div
								key={stat.label}
								className="flex flex-col gap-2 bg-ink-950 px-4 py-5"
							>
								<dt className="font-mono text-[11px] tracking-[0.1em] text-ink-400">
									{stat.label}
								</dt>
								<dd className="font-display text-[28px] font-bold leading-none">
									{stat.value}
								</dd>
							</div>
						))}
					</dl>

					<ol className="divide-y divide-ink-800">
						{fp.phases.map((phase) => (
							<li key={phase.title} className="flex gap-4 py-4">
								<span className="w-[72px] shrink-0 pt-0.5 font-mono text-[13px] text-ink-400">
									{phase.weeks}
								</span>
								<p className="flex-1 text-ink-300">
									<strong className="font-semibold text-white">
										{phase.title}
									</strong>{" "}
									{phase.description}
								</p>
							</li>
						))}
					</ol>

					<div className="flex flex-wrap gap-3">
						<ButtonLink
							tone="dark"
							size="md"
							trailingIcon="arrow-right"
							href={fp.ctas.primary.href}
						>
							{fp.ctas.primary.label}
						</ButtonLink>
						<ButtonLink
							intent="secondary"
							size="md"
							tone="dark"
							href={fp.ctas.secondary.href}
						>
							{fp.ctas.secondary.label}
						</ButtonLink>
					</div>
				</div>
			</div>
		</section>
	);
}
