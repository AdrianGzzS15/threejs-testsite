/** Appendix K. `[YOUR NAME]` and `[YOUR EMAIL]` are left for the site owner to fill in. */
export interface ContentPageData {
	slug: "about" | "accessibility" | "privacy" | "terms";
	eyebrow: string;
	title: string;
	description: string;
	/** ISO date. */
	updated: string;
	intro: string;
	sections: { heading: string; body: string[] }[];
}

const UPDATED = "2026-12-01";

export const contentPages: Record<ContentPageData["slug"], ContentPageData> = {
	about: {
		slug: "about",
		eyebrow: "About",
		title: "About KINETIC",
		description: "A design and engineering concept for a monochrome, editorial fitness platform.",
		updated: UPDATED,
		intro:
			"KINETIC is a design and engineering concept by [YOUR NAME]: a monochrome, editorial fitness platform built with Next.js, TypeScript and Tailwind.",
		sections: [
			{
				heading: "The idea",
				body: [
					"Most training apps shout. KINETIC tries the opposite: black, white and type, so the plan and the numbers do the talking.",
					"Every program day, saved workout and library session runs in the same focused player, and every set you log feeds My Progress.",
				],
			},
			{
				heading: "How it's built",
				body: [
					"A session source (a program day, a saved workout, the draft or a library session) goes through one resolver into a single Session shape.",
					"A pure state machine runs that session in the player and turns it into a log. Progress selectors read the logs to build the KPIs, charts and records.",
					"All data is stored in your browser behind React providers, so a real backend can replace localStorage later without touching the pages.",
				],
			},
			{
				heading: "Credits",
				body: [
					"Type: Inter, Inter Tight and JetBrains Mono, served by Google Fonts.",
					"3D: three.js with React Three Fiber and drei.",
					"Photos: placeholder tones for now; final black-and-white photography to be credited here.",
				],
			},
		],
	},
	accessibility: {
		slug: "accessibility",
		eyebrow: "Accessibility",
		title: "Accessibility",
		description: "What KINETIC supports, what's still missing, and how to report a problem.",
		updated: UPDATED,
		intro: "KINETIC targets WCAG 2.2 AA.",
		sections: [
			{
				heading: "What's supported",
				body: [
					"Keyboard: every control is reachable and visible focus rings mark where you are.",
					"Screen readers: landmarks, one heading per page, labelled controls, and live regions for the rest timer.",
					"Reduced motion: with your system setting on, transforms, count-ups and staggered reveals are turned off.",
					"Contrast: text on white is ink-500 or darker, and controls are at least 44px tall.",
				],
			},
			{
				heading: "Known gaps",
				body: [
					"Exercise demos are placeholders without video or audio descriptions yet.",
					"The body map on the exercise library is easier with a mouse than with a keyboard.",
				],
			},
			{
				heading: "Contact",
				body: ["Found a barrier? Email [YOUR EMAIL] and describe the page and what happened."],
			},
		],
	},
	privacy: {
		slug: "privacy",
		eyebrow: "Privacy",
		title: "Privacy",
		description: "This demo keeps your data in your browser.",
		updated: UPDATED,
		intro: "This demo stores data only in your browser (localStorage). Nothing is sent to a server. Clear it any time from My Progress.",
		sections: [
			{
				heading: "What's stored",
				body: ["Your mock profile, check-ins, saved workouts, session logs and any session in progress."],
			},
			{
				heading: "Removing it",
				body: [
					"Use \"Clear demo data\" on My Progress for the demo logs, or clear this site's data in your browser settings to remove everything.",
				],
			},
		],
	},
	terms: {
		slug: "terms",
		eyebrow: "Terms",
		title: "Terms",
		description: "KINETIC is a portfolio demo.",
		updated: UPDATED,
		intro: "Portfolio demo. Not medical advice; consult a professional before starting a new training program.",
		sections: [
			{
				heading: "Use at your own risk",
				body: ["Programs and sessions are examples. Stop if something hurts, and scale loads to your own ability."],
			},
		],
	},
};
