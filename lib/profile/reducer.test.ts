import { describe, expect, it } from "vitest";
import type { OnboardingAnswers, Profile } from "@/lib/types/profile";
import {
	type ProfileAction,
	createInitialProfile,
	isProfile,
	profileReducer,
	toNumber,
	validateCheckIn,
} from "./reducer";

const answers: OnboardingAnswers = { goal: "run", days: 5, experience: "6-24-months", equipment: ["gym"] };
const run = (actions: ProfileAction[], from: Profile = createInitialProfile()) => actions.reduce(profileReducer, from);

describe("profile reducer", () => {
	it("signs in with a trimmed name and optional email", () => {
		expect(run([{ type: "SIGN_IN_MOCK", name: "  Ada  ", email: " " }])).toMatchObject({ signedIn: true, name: "Ada", email: undefined });
		expect(run([{ type: "SIGN_IN_MOCK", name: "Ada", email: "ada@example.com" }]).email).toBe("ada@example.com");
	});

	it("signs out but keeps training data", () => {
		const state = run([
			{ type: "SIGN_IN_MOCK", name: "Ada" },
			{ type: "ENROLL", slug: "hybrid-engine", startDate: "2026-11-16" },
			{ type: "SIGN_OUT" },
		]);
		expect(state).toMatchObject({ signedIn: false, name: undefined, enrollment: { programSlug: "hybrid-engine" } });
	});

	it("stores onboarding answers and the matched program", () => {
		const state = run([{ type: "COMPLETE_ONBOARDING", answers }]);
		expect(state.onboarding).toEqual(answers);
		expect(state.onboarding).not.toBe(answers);
		expect(state.recommended).toBe("hybrid-engine");
	});

	it("enrolls with a date-only start, and unenrolls", () => {
		const enrolled = run([{ type: "ENROLL", slug: "first-10k", startDate: "2026-11-30T09:15:00.000Z" }]);
		expect(enrolled.enrollment).toEqual({ programSlug: "first-10k", startDate: "2026-11-30" });
		expect(run([{ type: "UNENROLL" }], enrolled).enrollment).toBeUndefined();
	});

	it("keeps one check-in per day, oldest first", () => {
		const state = run([
			{ type: "ADD_CHECKIN", checkIn: { date: "2026-11-20", bodyweightKg: 80, sleepHours: 7 } },
			{ type: "ADD_CHECKIN", checkIn: { date: "2026-11-13", bodyweightKg: 81, sleepHours: 6 } },
			{ type: "ADD_CHECKIN", checkIn: { date: "2026-11-20", bodyweightKg: 79.5, sleepHours: 8 } },
		]);
		expect(state.checkIns.map((c) => [c.date, c.bodyweightKg])).toEqual([["2026-11-13", 81], ["2026-11-20", 79.5]]);
	});

	it("hydrates from storage", () => {
		const stored: Profile = { signedIn: true, name: "Ada", checkIns: [] };
		expect(run([{ type: "HYDRATE", profile: stored }])).toBe(stored);
	});

	const initial = createInitialProfile();
	it.each<[string, ProfileAction]>([
		["sign in with a blank name", { type: "SIGN_IN_MOCK", name: "   " }],
		["sign out when signed out", { type: "SIGN_OUT" }],
		["onboarding with no equipment", { type: "COMPLETE_ONBOARDING", answers: { ...answers, equipment: [] } }],
		["enroll in an unknown program", { type: "ENROLL", slug: "nope", startDate: "2026-11-16" }],
		["enroll with a bad date", { type: "ENROLL", slug: "hybrid-engine", startDate: "16/11/2026" }],
		["unenroll when not enrolled", { type: "UNENROLL" }],
		["an out-of-range check-in", { type: "ADD_CHECKIN", checkIn: { date: "2026-11-20", bodyweightKg: 20, sleepHours: 7 } }],
		["a check-in with a bad date", { type: "ADD_CHECKIN", checkIn: { date: "yesterday", bodyweightKg: 80, sleepHours: 7 } }],
	])("ignores %s", (_name, action) => {
		expect(profileReducer(initial, action)).toBe(initial);
	});
});

describe("validateCheckIn", () => {
	const DATE = "2026-11-26";

	it("returns the parsed check-in when valid", () => {
		expect(validateCheckIn({ bodyweightKg: "72,5", sleepHours: " 7.5 " }, DATE)).toEqual({
			errors: {},
			checkIn: { date: DATE, bodyweightKg: 72.5, sleepHours: 7.5 },
		});
	});

	it.each([
		["30", "0"],
		["250", "14"],
	])("accepts the bounds %s kg and %s h", (bodyweightKg, sleepHours) => {
		expect(validateCheckIn({ bodyweightKg, sleepHours }, DATE).errors).toEqual({});
	});

	it.each([
		["29.9", "bodyweightKg", "Bodyweight must be between 30 and 250 kg."],
		["250.1", "bodyweightKg", "Bodyweight must be between 30 and 250 kg."],
		["abc", "bodyweightKg", "Bodyweight must be between 30 and 250 kg."],
		["", "bodyweightKg", "Enter your bodyweight."],
	])("bodyweight %j → error", (bodyweightKg, field, message) => {
		const result = validateCheckIn({ bodyweightKg, sleepHours: "7" }, DATE);
		expect(result.errors).toEqual({ [field]: message });
		expect(result.checkIn).toBeUndefined();
	});

	it.each([
		["-1", "Sleep must be between 0 and 14 hours."],
		["14.5", "Sleep must be between 0 and 14 hours."],
		["   ", "Enter your average sleep."],
	])("sleep %j → error", (sleepHours, message) => {
		expect(validateCheckIn({ bodyweightKg: "80", sleepHours }, DATE).errors).toEqual({ sleepHours: message });
	});

	it("reports both fields at once", () => {
		expect(Object.keys(validateCheckIn({ bodyweightKg: "", sleepHours: "99" }, DATE).errors)).toEqual(["bodyweightKg", "sleepHours"]);
	});

	it("parses numbers strictly", () => {
		expect(toNumber("1e2")).toBeUndefined();
		expect(toNumber("7.")).toBeUndefined();
		expect(toNumber(Number.NaN)).toBeUndefined();
		expect(toNumber(80)).toBe(80);
	});
});

describe("isProfile", () => {
	it("accepts a stored profile and rejects broken shapes", () => {
		expect(isProfile(createInitialProfile())).toBe(true);
		expect(isProfile({ signedIn: true, checkIns: [], enrollment: { programSlug: "x", startDate: "2026-01-01" } })).toBe(true);
		expect(isProfile({ signedIn: "yes", checkIns: [] })).toBe(false);
		expect(isProfile({ signedIn: true, checkIns: [{ date: "x" }] })).toBe(false);
		expect(isProfile({ signedIn: true, checkIns: [], enrollment: "hybrid" })).toBe(false);
		expect(isProfile(null)).toBe(false);
	});
});
