"use client";

import { useWorkouts } from "@/hooks/useWorkouts";
import { resolveSession } from "@/lib/sessions/resolve";
import type { Session, SessionSource } from "@/lib/types/session";
import { useMemo } from "react";
import { SessionNotFound } from "./components/SessionNotFound";
import { Player } from "./Player";

interface PlayerViewProps {
	source: SessionSource;
	serverSession: Session | null;
}

export default function PlayerView({ source, serverSession }: PlayerViewProps) {
	const { workouts, ready } = useWorkouts();
	const session = useMemo(
		() => serverSession ?? (ready ? resolveSession(source, workouts) : null),
		[serverSession, ready, source, workouts],
	);

	
	if (!session && !ready) {
		return (
			<div
				aria-busy="true"
				className="page-container flex animate-pulse flex-col gap-10 pb-24 pt-24"
			>
				<p role="status" className="sr-only">
					Loading workout
				</p>
				<div className="h-3.5 w-48 rounded-full bg-ink-800" />
				<div className="h-[clamp(48px,7vw,112px)] w-3/5 rounded-2xl bg-ink-800" />
				<div className="h-64 rounded-2xl bg-ink-800" />
			</div>
		);
	}
	if (!session) {
		return <SessionNotFound />;
	}

	return <Player key={session.id} session={session} />;
}
