import type { ProgramWithDetail } from "@/lib/data/programDetails";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ImageSlot } from "@/components/ui/ImageSlot";

export function Hero({ program }: { program: ProgramWithDetail }) {
	return (
		<section
			data-theme="dark"
			aria-labelledby="program-title"
			className="bg-ink-950 text-white"
		>
			<div className="page-container flex flex-col gap-8 py-8">
				<Breadcrumb
					items={[
						{ label: "Programs", href: "/programs" },
						{
							label: program.discipline,
							href: `/programs?discipline=${program.discipline.toLowerCase()}`,
						},
						{ label: program.name },
					]}
				/>
				<div className="flex flex-wrap gap-8">
					<div className="flex flex-[1_1_520px] flex-col justify-between gap-10">
						<div className="flex flex-col gap-6">
							<div className="flex flex-wrap gap-2">
								{program.badges.map((badge) => (
									<Badge key={badge.label} variant={badge.variant} tone="dark">
										{badge.label}
									</Badge>
								))}
							</div>
							<h1
								id="program-title"
								className="font-display text-[clamp(64px,9vw,144px)] font-extrabold leading-[0.86] tracking-[-0.055em]"
							>
								{program.name}
							</h1>
							<p className="max-w-[48ch] text-[19px] leading-[1.55] text-ink-300">
								{program.intro}
							</p>
						</div>

						<div className="flex flex-col gap-8">
							<dl className="grid grid-cols-2 gap-px border-y border-ink-700 bg-ink-700 sm:grid-cols-4">
								{program.stats.map((stat) => (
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
							<div className="flex flex-wrap gap-3">
								<ButtonLink href="/workout" tone="dark" size="lg">
									Start program
								</ButtonLink>
								<Button
									intent="secondary"
									tone="dark"
									size="lg"
									leadingIcon="bookmark"
								>
									Save for later
								</Button>
							</div>
						</div>
					</div>

					<ImageSlot
						alt={program.hero.alt}
						tone={program.hero.tone}
						caption={program.hero.caption}
						rounded="rounded-[28px]"
						priority
						sizes="(min-width: 1024px) 45vw, 100vw"
						className="min-h-[620px] flex-[1_1_440px]"
					/>
				</div>
			</div>
		</section>
	);
}
