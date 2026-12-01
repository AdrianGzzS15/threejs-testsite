"use client";

import { useEffect, useState } from "react";

/**
 * The current time, refreshed every `intervalMs`; `null` stops ticking.
 * Timers derive from timestamps (`endsAt - now`), so a throttled background tab
 * just shows the right value on its next tick instead of drifting.
 */
export function useNow(intervalMs: number | null): number {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		if (intervalMs === null) return;
		const id = setInterval(() => setNow(Date.now()), intervalMs);
		return () => clearInterval(id);
	}, [intervalMs]);
	return now;
}
