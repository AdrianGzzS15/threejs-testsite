import { Button, ButtonLink } from "@/components/ui/Button";
import type { InProgress } from "@/lib/logs/reducer";
import { formatTarget, sessionMeta } from "@/lib/player/display";
import { backHref } from "@/lib/sessions/params";
import type { Session } from "@/lib/types/session";

interface ReadyScreenProps {
	session: Session;
	resumable: InProgress | null;
	onStart: () => void;
	onResume: () => void;
	onStartOver: () => void;
}

export function ReadyScreen({
	session,
	resumable,
	onStart,
	onResume,
	onStartOver,
}: ReadyScreenProps) {
	return (
		<section
			aria-labelledby="session-title"
			className="page-container flex flex-col gap-10 pb-24 pt-24"
		>
			<p className="eyebrow uppercase">{session.subtitle}</p>
			<h1
				id="session-title"
				className="font-display font-extrabold text-[clamp(48px,7vw,112px)] leading-[0.9] tracking-[-0.05em]"
			>
				{session.title}
			</h1>
			<p>{sessionMeta(session).text}</p>
			{resumable && (
				<div data-theme="light" className="flex flex-col gap-5 rounded-3xl bg-white p-7 text-ink-950">
					<p>
						You have a session in progress from{" "}
						{new Intl.DateTimeFormat(undefined, {
							hour: "numeric",
							minute: "2-digit",
						}).format(resumable.savedAt)}
						.
					</p>
					<div className="flex flex-wrap gap-3">
						<Button tone="light" onClick={onResume}>
							Resume
						</Button>
						<Button tone="light" intent="secondary" onClick={onStartOver}>
							Start over
						</Button>
					</div>
				</div>
			)}

			<ol>
				{session.blocks.flatMap((block) =>
					block.items.map((item) => (
						<li key={item.id}>
							<span>{block.label}</span>
							<span>{item.name}</span>
							<span>{formatTarget(item.dose)}</span>
						</li>
					)),
				)}
			</ol>
			<div className="flex flex-wrap gap-4">
				<Button intent="primary" tone="dark" size="lg" onClick={onStart}>
					Start session
				</Button>
				<ButtonLink
					intent="secondary"
					tone="dark"
					size="lg"
					href={backHref(session.source)}
				>
					Back
				</ButtonLink>
			</div>
		</section>
	);
}
