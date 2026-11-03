import type { Option } from "@/lib/data/explore";

export type Discipline = "Strength" | "Hybrid" | "Running" | "Mobility";
export type ProgramLevel = "Beginner" | "Intermediate" | "Advanced" | "All levels";
export type DisciplineFilter = Discipline | "All";
export type ProgramSort = "recommended" | "shortest" | "newest";

export interface ProgramImage {
  alt: string;
  tone: string;
  src?: string;
}

export interface Program {
  slug: string;
  name: string;
  discipline: Discipline;
  level: ProgramLevel;
  /** Display string for the meta pill, e.g. "8 WK · 3/WK · 45 MIN". */
  meta: string;
  /** Total length; drives the "Shortest first" sort. */
  weeks: number;
  description: string;
  image: ProgramImage;
}

/** List order is the "Recommended" order. */
export const programs: Program[] = [
  {
    slug: "foundation-strength",
    name: "Foundation Strength",
    discipline: "Strength",
    level: "Beginner",
    meta: "8 WK · 3/WK · 45 MIN",
    weeks: 8,
    description: "The big five lifts, coached from first rep to first test.",
    image: { alt: "Goblet squat setup", tone: "#D9D9D9" },
  },
  {
    slug: "hybrid-engine",
    name: "Hybrid Engine",
    discipline: "Hybrid",
    level: "Intermediate",
    meta: "12 WK · 5/WK · 55 MIN",
    weeks: 12,
    description: "Strength and aerobic work in one periodised week.",
    image: { alt: "Sled push on turf", tone: "#BFBFBF" },
  },
  {
    slug: "hypertrophy-block",
    name: "Hypertrophy Block",
    discipline: "Strength",
    level: "Intermediate",
    meta: "10 WK · 4/WK · 60 MIN",
    weeks: 10,
    description: "Upper/lower split with tracked sets to near failure.",
    image: { alt: "Incline dumbbell press", tone: "#CCCCCC" },
  },
  {
    slug: "first-10k",
    name: "First 10K",
    discipline: "Running",
    level: "Beginner",
    meta: "10 WK · 3/WK · 35 MIN",
    weeks: 10,
    description: "Run-walk to continuous 10K, with two strength micro-sessions.",
    image: { alt: "Runner on a park path", tone: "#E3E3E3" },
  },
  {
    slug: "half-marathon-build",
    name: "Half Marathon Build",
    discipline: "Running",
    level: "Intermediate",
    meta: "14 WK · 4/WK · 50 MIN",
    weeks: 14,
    description: "Tempo, long runs and a taper that respects race week.",
    image: { alt: "Runner on a city bridge at dawn", tone: "#B3B3B3" },
  },
  {
    slug: "power-and-speed",
    name: "Power & Speed",
    discipline: "Strength",
    level: "Advanced",
    meta: "6 WK · 4/WK · 50 MIN",
    weeks: 6,
    description: "Jumps, sprints and Olympic-lift derivatives.",
    image: { alt: "Box jump mid-air", tone: "#A6A6A6" },
  },
  {
    slug: "one-bell-six-weeks",
    name: "One Bell, Six Weeks",
    discipline: "Hybrid",
    level: "Intermediate",
    meta: "6 WK · 4/WK · 35 MIN",
    weeks: 6,
    description: "A full block with a single kettlebell.",
    image: { alt: "Kettlebell swing", tone: "#C9C9C9" },
  },
  {
    slug: "mobility-reset",
    name: "Mobility Reset",
    discipline: "Mobility",
    level: "All levels",
    meta: "4 WK · DAILY · 20 MIN",
    weeks: 4,
    description: "Daily flows for hips, spine and shoulders.",
    image: { alt: "90/90 hip stretch", tone: "#DEDEDE" },
  },
  {
    slug: "desk-athlete",
    name: "Desk Athlete",
    discipline: "Mobility",
    level: "Beginner",
    meta: "6 WK · 3/WK · 25 MIN",
    weeks: 6,
    description: "Undo long sitting days with strength-based mobility.",
    image: { alt: "Thoracic rotation on a mat", tone: "#D1D1D1" },
  },
];

/** "Newest" sort: these first, then the rest in list order. */
export const newestSlugs: string[] = ["hybrid-engine", "power-and-speed", "one-bell-six-weeks"];

export const disciplines: Discipline[] = ["Strength", "Hybrid", "Running", "Mobility"];

/** Tab order; counts are derived from `programs`, not stored. */
export const disciplineTabs: DisciplineFilter[] = ["All", ...disciplines];

export const sortOptions: Option<ProgramSort>[] = [
  { value: "recommended", label: "Recommended" },
  { value: "shortest", label: "Shortest first" },
  { value: "newest", label: "Newest" },
];

/* ---------- Section 1: header ---------- */

export const programsHeader = {
  eyebrow: `${programs.length} PROGRAMS · ${disciplines.length} DISCIPLINES`,
  title: "Programs",
  intro:
    "Structured blocks with progressive overload, scheduled deloads and a test week at the end. Choose one and follow it.",
};

/* ---------- Section 2: featured band ---------- */

export interface ProgramStat {
  label: string;
  value: string;
}

export interface ProgramPhase {
  weeks: string;
  title: string;
  description: string;
}

export const featuredProgram = {
  slug: "foundation-strength",
  name: "Foundation Strength",
  badges: { highlight: "Most started", level: "Beginner" },
  description:
    "Learn the squat, hinge, press, row and carry, then load them with intent. Built by Coach Ana Ruiz for your first serious block.",
  image: {
    alt: "Athlete locking out a deadlift, black and white",
    tone: "#262626",
    caption: "IMG · deadlift lockout, B/W",
  },
  stats: [
    { label: "LENGTH", value: "8 wk" },
    { label: "FREQUENCY", value: "3 / wk" },
    { label: "SESSION", value: "45 min" },
    { label: "KIT", value: "Gym" },
  ] satisfies ProgramStat[],
  phases: [
    { weeks: "WK 1–3", title: "Learn.", description: "Pattern practice, tempo work, light loads." },
    { weeks: "WK 4–6", title: "Load.", description: "Linear progression, +2.5 kg when reps are clean." },
    { weeks: "WK 7–8", title: "Test.", description: "Deload, then a 3-rep-max on the main lifts." },
  ] satisfies ProgramPhase[],
  ctas: {
    primary: { label: "Start program", href: "/programs/foundation-strength" },
    secondary: { label: "Preview week 1", href: "/programs/foundation-strength#week-1" },
  },
};

/* ---------- Section 4: match form ---------- */

export type Experience = "just-starting" | "6-24-months" | "2-plus-years";
export type DaysPerWeek = 3 | 4 | 5;
export type MainGoal = "stronger" | "run" | "move";

export interface MatchAnswers {
  experience: Experience;
  days: DaysPerWeek;
  goal: MainGoal;
}

export const matchCopy = {
  title: "Not sure where to start?",
  intro: "Three questions. We match you to a program and set your starting loads.",
  experienceLegend: "How long have you been training consistently?",
  daysLabel: "Days per week",
  goalLabel: "Main goal",
  submit: "Match me",
  resultHeading: "We recommend",
  reset: "Start over",
};

export const experienceOptions: Option<Experience>[] = [
  { value: "just-starting", label: "Just starting" },
  { value: "6-24-months", label: "6–24 months" },
  { value: "2-plus-years", label: "2+ years" },
];

/** Select values arrive as strings, so the form parses them back to `DaysPerWeek`. */
export const daysOptions: Option<`${DaysPerWeek}`>[] = [
  { value: "3", label: "3 days" },
  { value: "4", label: "4 days" },
  { value: "5", label: "5 days" },
];

export const goalOptions: Option<MainGoal>[] = [
  { value: "stronger", label: "Get stronger" },
  { value: "run", label: "Run further" },
  { value: "move", label: "Move better" },
];

export const defaultMatchAnswers: MatchAnswers = {
  experience: "6-24-months",
  days: 3,
  goal: "stronger",
};


export function getProgram(slug: string): Program | undefined {
  return programs.find((program) => program.slug === slug);
}