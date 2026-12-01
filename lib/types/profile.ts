import type { MatchAnswers } from "@/lib/data/programs";
import type { CheckIn } from "./log";

export type EquipmentAnswer = "gym" | "dumbbells" | "kettlebell" | "none";

/** The match form's answers plus equipment, so `matchProgram` accepts them as-is. */
export interface OnboardingAnswers extends MatchAnswers {
	/** At least one. */
	equipment: EquipmentAnswer[];
}

export interface Enrollment {
	programSlug: string;
	/** ISO date, YYYY-MM-DD. Week 1 starts here. */
	startDate: string;
}

export interface Profile {
	signedIn: boolean;
	name?: string;
	email?: string;
	onboarding?: OnboardingAnswers;
	/** Program slug from `matchProgram`. */
	recommended?: string;
	enrollment?: Enrollment;
	checkIns: CheckIn[];
}
