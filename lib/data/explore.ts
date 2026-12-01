export type Goal = "strength" | "endurance" | "muscle" | "mobility" | "lean" | "return";
export type Level = "Beginner" | "Intermediate" | "Advanced" | "All levels";
export type Equipment = "Full gym" | "Dumbbells only" | "Kettlebell" | "No equipment";
export type ContentType = "Programs" | "Single workouts" | "Guides";
export type LengthBucket = "any" | "under-20" | "20-40" | "40-plus";

export interface ExploreImage {
  alt: string;
  tone: string;
  src?: string;
}

export interface ExploreItem {
  id: string;
  href: string;
  kind: string;
  title: string;
  meta: string;
  /** Shown on the featured card only. */
  description?: string;
  image: ExploreImage;
  goals: Goal[];
  level: Level;
  /** Session length, or reading time for guides. */
  minutes: number;
  /** Most demanding kit the item needs. */
  equipment: Equipment;
  type: ContentType;
  /** Matched by search even when it isn't part of the visible copy. */
  coach?: string;
  featured?: boolean;
}

/** Same shape; the card shows `minutes` large. */
export type QuickSession = ExploreItem;

export interface Coach {
  slug: string;
  name: string;
  focus: string;
  image: ExploreImage;
}

export interface ExploreFilters {
  q: string;
  goal: Goal | "all";
  level: Level | "any";
  length: LengthBucket;
  equipment: Equipment | "any";
  type: ContentType | "any";
}

export interface Option<T extends string> {
  value: T;
  label: string;
}

export const exploreIntro =
  "Programs, single sessions, coaches and guides — filtered to the way you like to train.";

export const goalOptions: Option<ExploreFilters["goal"]>[] = [
  { value: "all", label: "All goals" },
  { value: "strength", label: "Build strength" },
  { value: "endurance", label: "Run further" },
  { value: "muscle", label: "Build muscle" },
  { value: "mobility", label: "Move better" },
  { value: "lean", label: "Get lean" },
  { value: "return", label: "Return to training" },
];

export const levelOptions: Option<ExploreFilters["level"]>[] = [
  { value: "any", label: "Any level" },
  { value: "Beginner", label: "Beginner" },
  { value: "Intermediate", label: "Intermediate" },
  { value: "Advanced", label: "Advanced" },
];

export const lengthOptions: Option<LengthBucket>[] = [
  { value: "any", label: "Any length" },
  { value: "under-20", label: "Under 20 min" },
  { value: "20-40", label: "20-40 min" },
  { value: "40-plus", label: "40+ min" },
];

/** "Full gym" is the default: with everything available, nothing is excluded. */
export const equipmentOptions: Option<ExploreFilters["equipment"]>[] = [
  { value: "any", label: "Full gym" },
  { value: "Dumbbells only", label: "Dumbbells only" },
  { value: "Kettlebell", label: "Kettlebell" },
  { value: "No equipment", label: "No equipment" },
];

export const typeOptions: Option<ExploreFilters["type"]>[] = [
  { value: "any", label: "All types" },
  { value: "Programs", label: "Programs" },
  { value: "Single workouts", label: "Single workouts" },
  { value: "Guides", label: "Guides" },
];

export const trending: ExploreItem[] = [
  {
    id: "one-bell-six-weeks",
    href: "/programs/one-bell-six-weeks",
    kind: "Program · Kettlebell",
    title: "One Bell, Six Weeks",
    meta: "6 WK · 4 DAYS/WK · 35 MIN · COACH ROSA LINDQVIST",
    description:
      "A complete strength and conditioning block with a single kettlebell and a square metre of floor.",
    image: { alt: "Kettlebell swing at the top of the arc, athlete in silhouette", tone: "#2A2A2A" },
    goals: ["strength", "lean"],
    level: "Intermediate",
    minutes: 35,
    equipment: "Kettlebell",
    type: "Programs",
    coach: "Rosa Lindqvist",
    featured: true,
  },
  {
    id: "first-working-weight",
    href: "/guides/first-working-weight",
    kind: "GUIDE · 6 MIN READ",
    title: "How to pick your first working weight",
    meta: "By Coach Theo Mensah",
    image: { alt: "Plates stacked beside a barbell", tone: "#E0E0E0" },
    goals: ["strength", "muscle", "return"],
    level: "Beginner",
    minutes: 6,
    equipment: "No equipment",
    type: "Guides",
    coach: "Theo Mensah",
  },
  {
    id: "engine-builder",
    href: "/sessions/engine-builder",
    kind: "WORKOUT · 30 MIN",
    title: "Engine Builder: 5 × 4 min row intervals",
    meta: "Rower · Intermediate",
    image: { alt: "Athlete on a rowing machine, mid-drive", tone: "#CFCFCF" },
    goals: ["endurance", "lean"],
    level: "Intermediate",
    minutes: 30,
    equipment: "Full gym",
    type: "Single workouts",
  },
  {
    id: "single-leg-runners",
    href: "/sessions/single-leg-runners",
    kind: "WORKOUT · 25 MIN",
    title: "Single-leg strength for runners",
    meta: "Dumbbells · All levels",
    image: { alt: "Rear-foot-elevated split squat", tone: "#BDBDBD" },
    goals: ["strength", "endurance"],
    level: "All levels",
    minutes: 25,
    equipment: "Dumbbells only",
    type: "Single workouts",
  },
  {
    id: "deload-week",
    href: "/guides/deload-week",
    kind: "GUIDE · 4 MIN READ",
    title: "Why your deload week matters",
    meta: "By Coach Ana Ruiz",
    image: { alt: "Resting athlete on a bench, towel on shoulders", tone: "#D6D6D6" },
    goals: ["strength", "muscle", "return"],
    level: "All levels",
    minutes: 4,
    equipment: "No equipment",
    type: "Guides",
    coach: "Ana Ruiz",
  },
];

export const quickSessions: QuickSession[] = [
  {
    id: "morning-mobility",
    href: "/sessions/morning-mobility",
    kind: "WORKOUT · 10 MIN",
    title: "Morning mobility flow",
    meta: "No equipment · All levels",
    image: { alt: "Athlete in a deep lunge stretch", tone: "#DEDEDE" },
    goals: ["mobility", "return"],
    level: "All levels",
    minutes: 10,
    equipment: "No equipment",
    type: "Single workouts",
  },
  {
    id: "kettlebell-emom",
    href: "/sessions/kettlebell-emom",
    kind: "WORKOUT · 15 MIN",
    title: "Kettlebell EMOM",
    meta: "One kettlebell · Intermediate",
    image: { alt: "Kettlebell on a gym floor", tone: "#CFCFCF" },
    goals: ["strength", "lean"],
    level: "Intermediate",
    minutes: 15,
    equipment: "Kettlebell",
    type: "Single workouts",
  },
  {
    id: "core-anti-rotation",
    href: "/sessions/core-anti-rotation",
    kind: "WORKOUT · 12 MIN",
    title: "Core: anti-rotation",
    meta: "Band or cable · All levels",
    image: { alt: "Athlete holding a cable press", tone: "#D6D6D6" },
    goals: ["strength", "return"],
    level: "All levels",
    minutes: 12,
    equipment: "Full gym",
    type: "Single workouts",
  },
  {
    id: "treadmill-hills",
    href: "/sessions/treadmill-hills",
    kind: "WORKOUT · 18 MIN",
    title: "Treadmill hill repeats",
    meta: "Treadmill · Intermediate",
    image: { alt: "Runner on an inclined treadmill", tone: "#BDBDBD" },
    goals: ["endurance", "lean"],
    level: "Intermediate",
    minutes: 18,
    equipment: "Full gym",
    type: "Single workouts",
  },
];

export const coaches: Coach[] = [
  {
    slug: "ana-ruiz",
    name: "Ana Ruiz",
    focus: "Strength & powerlifting",
    image: { alt: "Portrait photo of Coach Ana Ruiz", tone: "#D9D9D9" },
  },
  {
    slug: "theo-mensah",
    name: "Theo Mensah",
    focus: "Hybrid & endurance",
    image: { alt: "Portrait photo of Coach Theo Mensah", tone: "#C7C7C7" },
  },
  {
    slug: "rosa-lindqvist",
    name: "Rosa Lindqvist",
    focus: "Kettlebell & conditioning",
    image: { alt: "Portrait photo of Coach Rosa Lindqvist", tone: "#B5B5B5" },
  },
  {
    slug: "kenji-arai",
    name: "Kenji Arai",
    focus: "Mobility & recovery",
    image: { alt: "Portrait photo of Coach Kenji Arai", tone: "#E3E3E3" },
  },
];
