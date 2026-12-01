import { getProgram } from "@/lib/data/programs";
import { matchProgram } from "@/lib/programs/match";
import type { CheckIn } from "@/lib/types/log";
import type { OnboardingAnswers, Profile } from "@/lib/types/profile";

export const PROFILE_KEY = "kinetic.profile";
export const PROFILE_VERSION = 1;

export function createInitialProfile(): Profile {
	return { signedIn: false, checkIns: [] };
}

export type ProfileAction =
	| { type: "SIGN_IN_MOCK"; name: string; email?: string }
	| { type: "SIGN_OUT" }
	| { type: "COMPLETE_ONBOARDING"; answers: OnboardingAnswers }
	| { type: "ENROLL"; slug: string; startDate: string }
	| { type: "UNENROLL" }
	| { type: "ADD_CHECKIN"; checkIn: CheckIn }
	| { type: "HYDRATE"; profile: Profile };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const isIsoDate = (value: string) => ISO_DATE.test(value) && !Number.isNaN(Date.parse(value));

/** Invalid actions return the same reference, like the player machine. */
export function profileReducer(state: Profile, action: ProfileAction): Profile {
	switch (action.type) {
		case "SIGN_IN_MOCK": {
			const name = action.name.trim();
			if (!name) return state;
			const email = action.email?.trim() || undefined;
			return { ...state, signedIn: true, name, email };
		}

		case "SIGN_OUT":
			// Identity goes; training data stays, because it lives on this device either way.
			if (!state.signedIn) return state;
			return { ...state, signedIn: false, name: undefined, email: undefined };

		case "COMPLETE_ONBOARDING":
			if (action.answers.equipment.length === 0) return state;
			return {
				...state,
				onboarding: { ...action.answers, equipment: [...action.answers.equipment] },
				recommended: matchProgram(action.answers).slug,
			};

		case "ENROLL": {
			const startDate = action.startDate.slice(0, 10);
			if (!getProgram(action.slug) || !isIsoDate(startDate)) return state;
			return { ...state, enrollment: { programSlug: action.slug, startDate } };
		}

		case "UNENROLL":
			if (!state.enrollment) return state;
			return { ...state, enrollment: undefined };

		case "ADD_CHECKIN": {
			const { checkIn } = action;
			if (!isIsoDate(checkIn.date) || Object.keys(checkInErrors(checkIn)).length > 0) return state;
			// One check-in per day: a second one that day replaces the first. Kept oldest first.
			const others = state.checkIns.filter((c) => c.date !== checkIn.date);
			const checkIns = [...others, { ...checkIn }].sort((a, b) => a.date.localeCompare(b.date));
			return { ...state, checkIns };
		}

		case "HYDRATE":
			return action.profile;
	}
}

/* ---------- Check-in validation ---------- */

export const CHECKIN_LIMITS = {
	bodyweightKg: { min: 30, max: 250 },
	sleepHours: { min: 0, max: 14 },
} as const;

export type CheckInField = keyof typeof CHECKIN_LIMITS;
export type CheckInErrors = Partial<Record<CheckInField, string>>;

/** Form fields arrive as text; numbers are accepted too. */
export type CheckInInput = Record<CheckInField, string | number>;

const MESSAGES: Record<CheckInField, { missing: string; range: string }> = {
	bodyweightKg: { missing: "Enter your bodyweight.", range: "Bodyweight must be between 30 and 250 kg." },
	sleepHours: { missing: "Enter your average sleep.", range: "Sleep must be between 0 and 14 hours." },
};

/** "72,5" and " 72.5 " both read as 72.5; empty or non-numeric text is `undefined`. */
export function toNumber(value: string | number): number | undefined {
	if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
	const text = value.trim().replace(",", ".");
	if (!/^\d+(\.\d+)?$/.test(text)) return undefined;
	return Number(text);
}

function checkInErrors(input: CheckInInput): CheckInErrors {
	const errors: CheckInErrors = {};
	for (const field of Object.keys(CHECKIN_LIMITS) as CheckInField[]) {
		const raw = input[field];
		const n = toNumber(raw);
		const { min, max } = CHECKIN_LIMITS[field];
		if (typeof raw === "string" && raw.trim() === "") errors[field] = MESSAGES[field].missing;
		else if (n === undefined || n < min || n > max) errors[field] = MESSAGES[field].range;
	}
	return errors;
}

/** Field errors for the form (empty when valid), plus the parsed check-in when it is valid. */
export function validateCheckIn(
	input: CheckInInput,
	date: string,
): { errors: CheckInErrors; checkIn?: CheckIn } {
	const errors = checkInErrors(input);
	if (Object.keys(errors).length > 0) return { errors };
	return {
		errors,
		checkIn: { date, bodyweightKg: toNumber(input.bodyweightKg)!, sleepHours: toNumber(input.sleepHours)! },
	};
}

/* ---------- Storage guard ---------- */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Shallow shape check for data read back from localStorage. */
export function isProfile(value: unknown): value is Profile {
	return (
		isRecord(value) &&
		typeof value.signedIn === "boolean" &&
		Array.isArray(value.checkIns) &&
		value.checkIns.every(
			(c) => isRecord(c) && typeof c.date === "string" && typeof c.bodyweightKg === "number" && typeof c.sleepHours === "number",
		) &&
		(value.enrollment === undefined ||
			(isRecord(value.enrollment) &&
				typeof value.enrollment.programSlug === "string" &&
				typeof value.enrollment.startDate === "string"))
	);
}
