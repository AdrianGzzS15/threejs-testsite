"use client";

import { useContext } from "react";
import { InProgressContext, LogsContext } from "@/providers/SessionLogProvider";

export function useLogs() {
	const value = useContext(LogsContext);
	if (!value) throw new Error("useLogs must be used inside SessionLogProvider");
	return value;
}

/** The saved in-progress session. Kept apart from `useLogs` so snapshot saves don't re-render log readers. */
export function useInProgress() {
	const value = useContext(InProgressContext);
	if (!value) throw new Error("useInProgress must be used inside SessionLogProvider");
	return value;
}
