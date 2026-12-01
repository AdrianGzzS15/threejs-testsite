import { ButtonLink } from "@/components/ui/Button";

export function SessionNotFound() {
	return (
		<section
			aria-labelledby="not-found-title"
			className="page-container flex min-h-dvh flex-col items-start justify-center gap-6 py-24"
		>
			<h1
				id="not-found-title"
				className="font-display font-extrabold text-[clamp(48px,7vw,112px)] leading-[0.9] tracking-[-0.05em]"
			>
				{"We couldn't find that session."}
			</h1>
			<p className="text-ink-400">
				The link may be out of date, or the workout was deleted.
			</p>
			<ButtonLink href="/programs" tone="dark">
				Browse programs
			</ButtonLink>
		</section>
	);
}
