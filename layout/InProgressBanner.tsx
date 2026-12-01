"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useInProgress } from "@/hooks/useLogs";
import { playerHref } from "@/lib/sessions/params";

export function InProgressBanner() {
	const { inProgress, ready } = useInProgress();
	const pathname = usePathname();
	if (!ready || !inProgress || pathname === "/workout") return null;
	const { session } = inProgress.snapshot;

	return (
		<div role="status" className="bg-ink-950 text-white">
			<div className="page-container flex min-h-11 items-center gap-2 text-sm">
				<span className="shrink-0">Session in progress ·</span>
				<span className="truncate font-medium">{session.title}</span>
				<span aria-hidden="true">·</span>
				<Link
					href={playerHref(session.source)}
					className="inline-flex min-h-11 shrink-0 items-center font-semibold underline underline-offset-4"
				>
					Resume
				</Link>
			</div>
		</div>
	);
}
