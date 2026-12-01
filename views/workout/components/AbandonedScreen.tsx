import { ButtonLink } from "@/components/ui/Button";

interface AbandonedScreenProps {
	sets: number;
	href: string;
	onSave: () => void;
	onDiscard: () => void;
}

/** After End session: keep the partial log or drop it, then leave. Both are links so no router is needed. */
export function AbandonedScreen({ sets, href, onSave, onDiscard }: AbandonedScreenProps) {
	return (
		<section aria-labelledby="ended-title" className="page-container flex flex-col items-start gap-6 pb-24 pt-24">
			<p className="eyebrow text-ink-400">Session ended</p>
			<h1 id="ended-title" className="font-display text-[clamp(40px,5vw,72px)] font-extrabold leading-[0.95] tracking-[-0.04em]">
				{sets > 0 ? `Save the ${sets} ${sets === 1 ? "set" : "sets"} you did?` : "No sets logged."}
			</h1>
			<div className="flex flex-wrap gap-4">
				{sets > 0 && (
					<ButtonLink href={href} tone="dark" size="lg" onClick={onSave}>
						Save partial log
					</ButtonLink>
				)}
				<ButtonLink href={href} intent="secondary" tone="dark" size="lg" onClick={onDiscard}>
					{sets > 0 ? "Discard" : "Leave"}
				</ButtonLink>
			</div>
		</section>
	);
}
