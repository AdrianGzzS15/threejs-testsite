import type { Guide } from "@/lib/types/content";

/** Appendix D.2. `related` mixes guide and program slugs; pages look each up in both. */
export const guides: Guide[] = [
	{
		slug: "first-working-weight",
		title: "How to pick your first working weight",
		author: "theo-mensah",
		readMin: 6,
		dek: "Start lighter than your ego wants. Here's a simple way to find a weight you can progress for weeks.",
		sections: [
			{
				heading: "Start with the empty bar.",
				body: [
					"Your first sets are practice, not tests. Do 2 sets of 5 with the bar and film one from the side.",
					"If the pattern looks the same on rep 5 as on rep 1, you're ready to add weight.",
				],
			},
			{
				heading: "Climb in small jumps.",
				body: [
					"Add 5–10 kg for lower-body lifts and 2.5–5 kg for upper-body lifts. Do 5 reps each time.",
					"Stop the climb when the last rep slows down noticeably or your form changes.",
				],
			},
			{
				heading: "Back off 10%.",
				body: [
					"Take 10% off that final weight. That's your working weight for week 1.",
					"It should feel like you could do two or three more reps: an RPE of about 7.",
				],
			},
			{
				heading: "Progress when it's clean.",
				body: [
					"When every rep of every set looks the same, add 2.5 kg next session.",
					"Log it in KINETIC and the plan adjusts automatically.",
				],
			},
		],
		related: ["deload-week", "foundation-strength"],
	},
	{
		slug: "deload-week",
		title: "Why your deload week matters",
		author: "ana-ruiz",
		readMin: 4,
		dek: "Lifting less on purpose is how you keep lifting more.",
		sections: [
			{
				heading: "Fatigue hides fitness.",
				body: [
					"After a few hard weeks, tiredness masks the strength you've built.",
					"A deload clears that fatigue so the gains can show up.",
				],
			},
			{
				heading: "What changes, what doesn't.",
				body: [
					"Cut the number of sets by about 40%. Keep the weights moderate and the technique sharp.",
					"You still train; you just leave the gym feeling better than when you arrived.",
				],
			},
			{
				heading: "Signs you need one sooner.",
				body: [
					"Bar speed is dropping, sleep is worse, or joints ache for days.",
					"Two of those in one week? Take the deload early.",
				],
			},
			{
				heading: "Come back hungrier.",
				body: [
					"The week after a deload is often when PRs happen.",
					"That's not luck — it's the plan working.",
				],
			},
		],
		related: ["first-working-weight", "hybrid-engine"],
	},
];

export function getGuide(slug: string): Guide | undefined {
	return guides.find((guide) => guide.slug === slug);
}

export function getAllGuideSlugs(): string[] {
	return guides.map((guide) => guide.slug);
}
