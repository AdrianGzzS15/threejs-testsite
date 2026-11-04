import {
	getProgram,
	type Program,
	type ProgramImage,
	type ProgramStat,
} from "./programs";

export type Phase =
	| "Base"
	| "Build"
	| "Peak"
	| "Deload"
	| "Test"
	| "Learn"
	| "Load";
export type Weekday = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export interface SessionRow {
	block: string;
	movement: string;
	dose: string;
	rest: string;
}

export interface DayPlan {
	day: Weekday;
	session: string;
	duration: string;
}

export interface ProgramDetail {
	slug: string;
	badges: { label: string; variant: "solid" | "outline" }[];
	intro: string;
	stats: ProgramStat[];
	hero: ProgramImage & { caption?: string };
	weeks: number;
	/** Planned training volume, one entry per week. */
	volume: number[];
	/** Phase of each week; index 0 is week 1. Plain data so it can cross to client components. */
	phases: Phase[];
	/** Only the phases this program uses. */
	phaseNotes: Partial<Record<Phase, string>>;
	fit: string[];
	kit: string[];
	coach: { name: string; role: string; quote: string; portrait: ProgramImage };
	faqs: { q: string; a: string }[];
	/** Slugs of related programs. */
	related: string[];
}

export type ProgramWithDetail = Program & ProgramDetail;

/** Keyed by slug. Programs without an entry show the "coming soon" state. */
const programDetails: Partial<Record<string, ProgramDetail>> = {
	"hybrid-engine": {
		slug: "hybrid-engine",
		badges: [
			{ label: "New", variant: "solid" },
			{ label: "Intermediate", variant: "outline" },
			{ label: "Hybrid", variant: "outline" },
		],
		intro:
			"Lift heavy and run far in the same week without one stealing from the other. Strength and aerobic work are periodised together, with two deloads and a test week built in.",
		stats: [
			{ label: "LENGTH", value: "12 wk" },
			{ label: "FREQUENCY", value: "5–6 / wk" },
			{ label: "SESSION", value: "40–90 min" },
			{ label: "KIT", value: "Gym + road" },
		],
		hero: {
			alt: "Athlete pushing a weighted sled across turf, black and white",
			tone: "#262626",
			caption: "IMG · sled push, turf, B/W",
		},
		weeks: 12,
		volume: [55, 62, 70, 40, 68, 76, 84, 46, 80, 88, 92, 50],
		phases: [
			"Base",
			"Base",
			"Base",
			"Deload",
			"Build",
			"Build",
			"Build",
			"Deload",
			"Peak",
			"Peak",
			"Peak",
			"Test",
		],
		phaseNotes: {
			Base: "Moderate loads, conversational running. Learn the weekly rhythm.",
			Build: "Loads climb 2.5–5% a week; tempo work replaces one easy run.",
			Peak: "Heaviest lifting and threshold intervals. Sleep matters most here.",
			Deload: "About 40% less volume. Keep the intensity, drop the sets.",
			Test: "Taper, then 3-rep maxes and a 10K time trial.",
		},
		fit: [
			"You can run 5 km without stopping",
			"You've squatted and deadlifted before",
			"You want strength without losing your engine",
		],
		kit: [
			"Barbell, rack and plates",
			"Pull-up bar, dumbbells, a sled or rower",
			"Running shoes and a heart-rate monitor (optional)",
		],
		coach: {
			name: "Theo Mensah",
			role: "Hybrid & endurance coach",
			quote:
				"Hard days hard, easy days truly easy. The program only works if your zone 2 runs feel almost too slow.",
			portrait: { alt: "Portrait photo of Coach Theo Mensah", tone: "#BDBDBD" },
		},
		faqs: [
			{
				q: "Can I swap the long run for cycling or rowing?",
				a: 'Yes. Any steady aerobic effort at the same duration and heart rate works. Log it as "Long effort" and progress tracking still holds.',
			},
			{
				q: "What if I miss a session?",
				a: "Move it to the next free day, but never stack two strength days back to back. If you miss more than two in a week, repeat the week.",
			},
			{
				q: "How are starting weights set?",
				a: "From your last logged lifts, or from a short calibration session in week 1 if you are new to KINETIC.",
			},
			{
				q: "Do I need to run fast in the test week?",
				a: "No. The 10K is a benchmark against yourself. Even pacing matters more than the final time.",
			},
		],
		related: ["mobility-reset", "half-marathon-build", "one-bell-six-weeks"],
	},
	"foundation-strength": {
		slug: "foundation-strength",
		badges: [
			{ label: "Most started", variant: "solid" },
			{ label: "Beginner", variant: "outline" },
		],
		intro:
			"Learn the squat, hinge, press, row and carry, then load them with intent.",
		stats: [
			{ label: "LENGTH", value: "8 wk" },
			{ label: "FREQUENCY", value: "3 / wk" },
			{ label: "SESSION", value: "45 min" },
			{ label: "KIT", value: "Gym" },
		],
		hero: {
			alt: "Athlete locking out a deadlift, black and white",
			tone: "#262626",
			caption: "IMG · deadlift lockout, B/W",
		},
		weeks: 8,
		volume: [50, 56, 62, 66, 72, 78, 48, 40],
		phases: ["Learn", "Learn", "Learn", "Load", "Load", "Load", "Test", "Test"],
		phaseNotes: {
			Learn: "Pattern practice, tempo work, light loads.",
			Load: "Linear progression, +2.5 kg when reps are clean.",
			Test: "Deload, then a 3-rep-max on the main lifts.",
		},
		fit: [
			"You're new to barbell training, or coming back after a long break",
			"You can train three days a week for about 45 minutes",
			"You want technique coached before you chase numbers",
		],
		kit: [
			"Barbell, rack and plates",
			"Adjustable bench and a pair of dumbbells",
			"A kettlebell for carries (optional)",
		],
		coach: {
			name: "Ana Ruiz",
			role: "Strength coach",
			quote:
				"Own the pattern before you add the plates. Every clean rep you bank now is weight you get to lift in week six.",
			portrait: { alt: "Portrait photo of Coach Ana Ruiz", tone: "#BDBDBD" },
		},
		faqs: [
			{
				q: "I've never used a barbell. Is this too much?",
				a: "No. Weeks 1-3 start with an empty bar and tempo work, and every lift has a demo in the player.",
			},
			{
				q: "What if a rep breaks down?",
				a: "Stop the set and keep the load for next session. You only add 2.5 kg when every rep is clean.",
			},
			{
				q: "How are starting weights set?",
				a: "From your last logged lifts, or from a short calibration session in week 1 if you are new to KINETIC.",
			},
			{
				q: "Do I have to max out in week 8?",
				a: "No. The 3-rep max is optional. A heavy triple at RPE 8 still shows your progress.",
			},
		],
		related: ["hypertrophy-block", "mobility-reset", "one-bell-six-weeks"],
	},
};

export function getProgramDetail(slug: string): ProgramWithDetail | undefined {
	const program = getProgram(slug);
	const detail = programDetails[slug];
	if (!program || !detail) return undefined;
	return { ...program, ...detail };
}

export function getRelatedPrograms(detail: Pick<ProgramDetail, "related">): Program[] {
	return detail.related.flatMap((slug) => getProgram(slug) ?? []);
}

/** Bar and legend fill by phase. Only phases with session rules appear in the plan. */
export const phaseSwatch: Partial<Record<Phase, string>> = {
	Base: "bg-ink-300",
	Build: "bg-ink-450",
	Peak: "bg-ink-950",
	Test: "bg-ink-950",
	Deload: "border border-dashed border-ink-450 bg-white",
};

/** Fixed copy for the detail page sections (Appendix §C, §F, §G). */
export const programDetailCopy = {
	plan: {
		eyebrow: "THE PLAN",
		title: ["Twelve weeks,", "four phases."],
		legend: [
			{ label: "Base", phase: "Base" },
			{ label: "Build", phase: "Build" },
			{ label: "Peak & test", phase: "Peak" },
			{ label: "Deload", phase: "Deload" },
		] satisfies { label: string; phase: Phase }[],
		weekGroupLabel: "Choose a week",
		summaryLead: "Bar height = planned training volume.",
		previewLabel: "Preview in player",
		tableHeaders: ["BLOCK", "MOVEMENT", "DOSE", "REST"],
		rulesComingSoon: "Session plan coming soon",
	},
	fitTitle: "Built for you if",
	kitTitle: "You'll need",
	faqTitle: "Questions",
	relatedTitle: "Pairs well with",
	comingSoon: { title: "Detailed plan coming soon", action: "Browse all programs" },
	notFound: {
		metaTitle: "Program not found — KINETIC",
		eyebrow: "404",
		title: "Program not found.",
		body: "This program doesn't exist or has moved. Every current block is on the Programs page.",
		action: "Back to programs",
	},
};
