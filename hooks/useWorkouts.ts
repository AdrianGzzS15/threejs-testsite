"use client";

import { useContext } from "react";
import { WorkoutsContext } from "@/providers/WorkoutsProvider";

export function useWorkouts() {
	const value = useContext(WorkoutsContext);
	if (!value) throw new Error("useWorkouts must be used inside WorkoutsProvider");
	return value;
}
