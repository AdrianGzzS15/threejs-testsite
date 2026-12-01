import type { Coach } from "@/lib/types/content";

/** Appendix D.3. The coaches are fictional. */
export const coaches: Coach[] = [
	{
		slug: "ana-ruiz",
		name: "Ana Ruiz",
		focus: "Strength & powerlifting",
		bio: "Former competitive powerlifter who now coaches first-time lifters and returning athletes. Ana's programs are simple, heavy and patient.",
		specialties: ["Barbell technique", "Strength progression", "Returning to training"],
		quote: "Strength is a skill. Practice it like one.",
		programs: ["foundation-strength", "hypertrophy-block", "power-and-speed"],
		sessions: ["core-anti-rotation"],
		guides: ["deload-week"],
		portrait: { alt: "Portrait photo of Coach Ana Ruiz", tone: "#D9D9D9" },
	},
	{
		slug: "theo-mensah",
		name: "Theo Mensah",
		focus: "Hybrid & endurance",
		bio: "Runner turned strength coach who builds athletes who can do both. Theo's weeks balance hard lifting with genuinely easy aerobic work.",
		specialties: ["Concurrent training", "Running economy", "Zone 2"],
		quote: "Hard days hard, easy days truly easy.",
		programs: ["hybrid-engine", "first-10k", "half-marathon-build"],
		sessions: ["engine-builder", "single-leg-runners", "treadmill-hills"],
		guides: ["first-working-weight"],
		portrait: { alt: "Portrait photo of Coach Theo Mensah", tone: "#C7C7C7" },
	},
	{
		slug: "rosa-lindqvist",
		name: "Rosa Lindqvist",
		focus: "Kettlebell & conditioning",
		bio: "Kettlebell specialist who proves you need very little equipment to get very fit.",
		specialties: ["Kettlebell sport", "Conditioning", "Minimal-equipment training"],
		quote: "One bell and a square metre of floor is enough.",
		programs: ["one-bell-six-weeks"],
		sessions: ["kettlebell-emom"],
		guides: [],
		portrait: { alt: "Portrait photo of Coach Rosa Lindqvist", tone: "#B5B5B5" },
	},
	{
		slug: "kenji-arai",
		name: "Kenji Arai",
		focus: "Mobility & recovery",
		bio: "Movement coach focused on keeping desk-bound athletes moving well for decades.",
		specialties: ["Mobility", "Recovery", "Breathwork"],
		quote: "Move a little, every day.",
		programs: ["mobility-reset", "desk-athlete"],
		sessions: ["morning-mobility"],
		guides: [],
		portrait: { alt: "Portrait photo of Coach Kenji Arai", tone: "#E3E3E3" },
	},
];

export function getCoach(slug: string): Coach | undefined {
	return coaches.find((coach) => coach.slug === slug);
}

export function getAllCoachSlugs(): string[] {
	return coaches.map((coach) => coach.slug);
}
