import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ButtonLink } from "@/components/ui/Button";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { AddAllToWorkoutButton } from "@/components/workouts/AddAllToWorkoutButton";
import { getCoach } from "@/lib/data/coaches";
import { quickSessions, trending } from "@/lib/data/explore";
import { exerciseSlugFor } from "@/lib/sessions/movement-map";
import { playerHref } from "@/lib/sessions/params";
import type { LibrarySession } from "@/lib/types/content";
import { CoachMini } from "@/views/coaches/components/CoachMini";
import { QuickSessionCard } from "@/views/explore/sections/QuickSessions/QuickSessionCard";

const HEADERS = ["BLOCK", "MOVEMENT", "DOSE", "REST"];

/** §I.1 */
export default function SessionView({ session }: { session: LibrarySession }) {
	const coach = session.coach ? getCoach(session.coach) : undefined;
	const rows = session.blocks.map((row) => ({ ...row, slug: exerciseSlugFor(row.name) }));
	const more = [...trending, ...quickSessions]
		.filter((item) => item.type === "Single workouts" && item.id !== session.slug)
		.slice(0, 3);

	return (
		<>
			<section data-theme="dark" aria-labelledby="session-title" className="bg-ink-950 text-white">
				<div className="page-container flex flex-col gap-8 py-8">
					<Breadcrumb items={[{ label: "Explore", href: "/explore" }, { label: "Sessions" }, { label: session.title }]} />
					<div className="flex flex-wrap gap-8">
						<div className="flex flex-[1_1_520px] flex-col justify-between gap-10">
							<div className="flex flex-col gap-6">
								<div className="flex flex-wrap gap-2">
									<Badge tone="dark">{session.kind}</Badge>
									<Badge variant="outline" tone="dark">
										{session.level}
									</Badge>
								</div>
								<h1
									id="session-title"
									className="font-display text-[clamp(48px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]"
								>
									{session.title}
								</h1>
								<p className="max-w-[48ch] text-[19px] leading-[1.55] text-ink-300">{session.summary}</p>
							</div>
							<div className="flex flex-col gap-8">
								<dl className="grid grid-cols-2 gap-px border-y border-ink-700 bg-ink-700 sm:grid-cols-4">
									{[
										["LENGTH", `${session.minutes} min`],
										["KIT", session.equipment],
										["LEVEL", session.level],
										["COACH", coach?.name ?? "KINETIC"],
									].map(([label, value]) => (
										<div key={label} className="flex flex-col gap-2 bg-ink-950 px-4 py-5">
											<dt className="font-mono text-[11px] tracking-[0.1em] text-ink-400">{label}</dt>
											<dd className="font-display text-xl font-bold leading-tight">{value}</dd>
										</div>
									))}
								</dl>
								<div className="flex flex-wrap gap-3">
									<ButtonLink href={playerHref({ kind: "library", slug: session.slug })} tone="dark" size="lg" leadingIcon="play">
										Start session
									</ButtonLink>
									<AddAllToWorkoutButton slugs={rows.flatMap((r) => (r.slug ? [r.slug] : []))} />
								</div>
							</div>
						</div>
						<ImageSlot
							alt={session.image.alt}
							src={session.image.src}
							tone={session.image.tone}
							caption="IMG · session"
							rounded="rounded-[28px]"
							priority
							sizes="(min-width: 1024px) 45vw, 100vw"
							className="min-h-[420px] flex-[1_1_440px]"
						/>
					</div>
				</div>
			</section>

			<section aria-labelledby="blocks-title" className="page-container flex flex-col gap-8 pt-24">
				<h2 id="blocks-title" className="font-display text-[clamp(40px,5vw,72px)] font-extrabold tracking-[-0.045em]">
					The session
				</h2>
				<div tabIndex={0} role="region" aria-labelledby="blocks-title" className="overflow-x-auto">
					<table className="w-full min-w-[520px] border-collapse text-left">
						<thead>
							<tr className="border-b border-ink-950">
								{HEADERS.map((h) => (
									<th key={h} scope="col" className="pb-3 pr-4 font-mono text-xs font-medium text-ink-500">
										{h}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{rows.map((row) => (
								<tr key={row.block + row.name} className="border-b border-ink-200">
									<td className="py-4 pr-4">{row.block}</td>
									<th scope="row" className="py-4 pr-4 font-semibold">
										{row.slug ? (
											<Link href={`/exercises?exercise=${row.slug}`} className="underline underline-offset-4 hover:no-underline">
												{row.name}
											</Link>
										) : (
											row.name
										)}
									</th>
									<td className="py-4 pr-4 font-mono text-[13px]">{row.dose}</td>
									<td className="py-4 pr-4 font-mono text-[13px]">{row.rest}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			{coach && (
				<section aria-labelledby="coach-credit" className="page-container flex flex-col gap-6 pt-24">
					<h2 id="coach-credit" className="eyebrow text-ink-500">
						Coached by
					</h2>
					<CoachMini coach={coach} />
				</section>
			)}

			<section aria-labelledby="more-title" className="page-container flex flex-col gap-8 py-24">
				<h2 id="more-title" className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.035em]">
					More quick sessions
				</h2>
				<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{more.map((item) => (
						<li key={item.id}>
							<QuickSessionCard session={item} />
						</li>
					))}
				</ul>
			</section>
		</>
	);
}
