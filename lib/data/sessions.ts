import type { LibrarySession } from "@/lib/types/content";

/** Appendix D.1. Dose and rest stay as display text; `parseDose` structures them for the player. */
export const librarySessions: LibrarySession[] = [
	{
		slug: "engine-builder",
		title: "Engine Builder: 5 × 4 min row intervals",
		kind: "WORKOUT",
		minutes: 30,
		level: "Intermediate",
		equipment: "Rower",
		coach: "theo-mensah",
		summary:
			"Five hard rowing intervals that build the aerobic engine without beating up your legs.",
		blocks: [
			{ block: "W", name: "Easy row", dose: "5 min, easy", rest: "—" },
			{ block: "A", name: "Row interval", dose: "5 × 4 min @ hard but even", rest: "2 min" },
			{ block: "C", name: "Cool-down row", dose: "5 min, easy", rest: "—" },
		],
		image: { alt: "Athlete on a rowing machine mid-stroke", tone: "#CFCFCF" },
	},
	{
		slug: "single-leg-runners",
		title: "Single-leg strength for runners",
		kind: "WORKOUT",
		minutes: 25,
		level: "All levels",
		equipment: "Dumbbells",
		coach: "theo-mensah",
		summary:
			"The single-leg work that keeps knees, hips and calves resilient for running.",
		blocks: [
			{ block: "A", name: "Bulgarian Split Squat", dose: "3 × 8 / side", rest: "60 s" },
			{ block: "B", name: "Single-leg RDL", dose: "3 × 8 / side", rest: "60 s" },
			{ block: "C1", name: "Calf raise", dose: "3 × 15", rest: "45 s" },
			{ block: "C2", name: "Dead Bug", dose: "3 × 8 / side", rest: "45 s" },
		],
		image: { alt: "Runner doing a split squat with dumbbells", tone: "#BDBDBD" },
	},
	{
		slug: "morning-mobility",
		title: "Morning mobility flow",
		kind: "WORKOUT",
		minutes: 10,
		level: "All levels",
		equipment: "No equipment",
		coach: "kenji-arai",
		summary: "Ten minutes to wake up hips, spine and shoulders.",
		blocks: [
			{ block: "A", name: "Hip 90/90 Switch", dose: "2 × 8 / side", rest: "—" },
			{ block: "B", name: "Thoracic Open Book", dose: "2 × 6 / side", rest: "—" },
			{ block: "C", name: "Couch stretch", dose: "2 × 45 s / side", rest: "—" },
			{ block: "D", name: "Dead Bug", dose: "1 × 8 / side", rest: "—" },
		],
		image: { alt: "Athlete in a 90/90 hip stretch on a mat", tone: "#DEDEDE" },
	},
	{
		slug: "kettlebell-emom",
		title: "Kettlebell EMOM",
		kind: "WORKOUT",
		minutes: 15,
		level: "Intermediate",
		equipment: "One kettlebell",
		coach: "rosa-lindqvist",
		summary: "Fifteen minutes, one bell: ten swings at the top of every minute.",
		blocks: [
			// Rest is the remainder of each minute; 40 s is the planned average.
			{ block: "A", name: "Kettlebell Swing", dose: "15 × 10 · EMOM", rest: "40 s" },
		],
		image: { alt: "Kettlebell swing at chest height", tone: "#B5B5B5" },
	},
	{
		slug: "core-anti-rotation",
		title: "Core: anti-rotation",
		kind: "WORKOUT",
		minutes: 12,
		level: "All levels",
		equipment: "Band or cable",
		coach: "ana-ruiz",
		summary: "Resist rotation, build a trunk that transfers force.",
		blocks: [
			{ block: "A", name: "Pallof Press", dose: "3 × 10 / side", rest: "45 s" },
			{ block: "B", name: "Dead Bug", dose: "3 × 8 / side", rest: "45 s" },
			{ block: "C", name: "Farmer's Carry", dose: "3 × 40 m", rest: "60 s" },
		],
		image: { alt: "Pallof press with a cable at chest height", tone: "#CCCCCC" },
	},
	{
		slug: "treadmill-hills",
		title: "Treadmill hill repeats",
		kind: "WORKOUT",
		minutes: 18,
		level: "Intermediate",
		equipment: "Treadmill",
		coach: "theo-mensah",
		summary: "Short, steep repeats for power and running economy.",
		blocks: [
			{ block: "W", name: "Easy jog", dose: "5 min", rest: "—" },
			{ block: "A", name: "Hill repeat @ 6%", dose: "6 × 60 s hard", rest: "60 s walk" },
			{ block: "C", name: "Cool-down walk", dose: "3 min", rest: "—" },
		],
		image: { alt: "Runner on an inclined treadmill", tone: "#D6D6D6" },
	},
];

export function getSession(slug: string): LibrarySession | undefined {
	return librarySessions.find((session) => session.slug === slug);
}

export function getAllSessionSlugs(): string[] {
	return librarySessions.map((session) => session.slug);
}
