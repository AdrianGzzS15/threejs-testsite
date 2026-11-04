import type { DayPlan, Phase, ProgramDetail, SessionRow } from "@/lib/data/programDetails";

/** Phase of a 1-based week. Callers parse `?week=` first, so out-of-range is a bug. */
export function phaseOf(detail: Pick<ProgramDetail, "phases">, week: number): Phase {
  const phase = detail.phases[week - 1];
  if (!phase) throw new RangeError(`Week ${week} is outside this program`);
  return phase;
}

/** Tuesday's session by phase (§D). */
const TUESDAY_SESSION: Partial<Record<Phase, string>> = {
  Base: "Zone 2 run",
  Deload: "Zone 2 run",
  Build: "Tempo intervals",
  Peak: "Threshold run",
};

const TEST_WEEK: readonly DayPlan[] = [
  { day: "MON", session: "Squat 3RM test", duration: "60 min" },
  { day: "TUE", session: "Easy run", duration: "30 min" },
  { day: "WED", session: "Bench & pull test", duration: "55 min" },
  { day: "THU", session: "Mobility", duration: "20 min" },
  { day: "FRI", session: "Rest", duration: "—" },
  { day: "SAT", session: "10K time trial", duration: "50 min" },
  { day: "SUN", session: "Rest", duration: "—" },
];

/** The 7 days of a week, Monday first (§D). */
export function buildWeek(detail: Pick<ProgramDetail, "phases">, week: number): DayPlan[] {
  const phase = phaseOf(detail, week);
  if (phase === "Test") return [...TEST_WEEK];

  const deload = phase === "Deload";
  const longEffort = phase === "Base" ? 75 : deload ? 50 : 90;

  return [
    { day: "MON", session: "Lower strength", duration: `${deload ? 40 : 55} min` },
    { day: "TUE", session: TUESDAY_SESSION[phase] ?? "Zone 2 run", duration: "40 min" },
    { day: "WED", session: "Upper strength", duration: `${deload ? 35 : 50} min` },
    { day: "THU", session: "Mobility", duration: "20 min" },
    { day: "FRI", session: "Full-body power", duration: "45 min" },
    { day: "SAT", session: "Long effort", duration: `${longEffort} min` },
    { day: "SUN", session: "Rest", duration: "—" },
  ];
}

/** Sets and load by phase (§D). Programs using other phases have no session rules yet. */
const PHASE_DOSE: Partial<Record<Phase, { sets: string; load: string }>> = {
  Base: { sets: "4 x 5", load: "RPE 7" },
  Build: { sets: "5 x 4", load: "RPE 8" },
  Peak: { sets: "5 x 3", load: "RPE 8-9" },
  Deload: { sets: "3 x 5", load: "RPE 6" },
  Test: { sets: "Ramp → 3RM", load: "Work to 3RM" },
};

/** Dose of the main row for runs and long efforts (§E). */
const RUN_DOSE: Partial<Record<string, string>> = {
  "Zone 2 run": "Conversational pace, HR zone 2",
  "Tempo intervals": "3 x 8 min @ 10K pace − 15 s",
  "Threshold run": "5 x 5 min @ threshold",
  "Long effort": "Run or row, steady, last 10 min faster",
  "Easy run": "Very easy, legs fresh for Saturday",
  "10K time trial": "Even splits, kick last 1 km",
};

export function hasPlanRules(detail: Pick<ProgramDetail, "phases">): boolean {
  return detail.phases.every((phase) => phase in PHASE_DOSE);
}

const row = (block: string, movement: string, dose: string, rest = "—"): SessionRow => ({
  block,
  movement,
  dose,
  rest,
});

/** Table rows for one session (§E). */
export function sessionRows(session: string, phase: Phase): SessionRow[] {
  const dose = PHASE_DOSE[phase];
  if (!dose) throw new RangeError(`No session rules for phase ${phase}`);
  const main = `${dose.sets} · ${dose.load}`;

  switch (session) {
    case "Lower strength":
    case "Squat 3RM test":
      return [
        row("A", "Barbell back squat", main, "2-3 min"),
        row("B", "Romanian deadlift", "3 x 8 · RPE 7", "2 min"),
        row("C1", "Bulgarian split squat", "3 x 8 / side", "60 s"),
        row("C2", "Dead bug", "3 x 8 / side", "60 s"),
        row("D", "Sled push", "6 x 20 m", "90 s"),
      ];
    case "Upper strength":
    case "Bench & pull test":
      return [
        row("A", "Bench press", main, "2-3 min"),
        row("B", "Weighted pull-up", "4 x 4-6", "2 min"),
        row("C1", "Single-arm DB row", "3 x 10 / side", "60 s"),
        row("C2", "Landmine press", "3 x 8 / side", "60 s"),
        row("D", "Farmer's carry", "4 x 40 m", "60 s"),
      ];
    case "Full-body power":
      return [
        row("A", "Box jump", "5 x 3", "Full"),
        row("B", "Hang power clean", `5 x 2 · ${dose.load}`, "2 min"),
        row("C", "Kettlebell swing", "10 x 10 EMOM"),
        row("D", "Pallof press", "3 x 10 / side", "45 s"),
      ];
    case "Mobility":
      return [
        row("A", "Hip 90/90 switch", "2 x 8 / side"),
        row("B", "Thoracic open book", "2 x 6 / side"),
        row("C", "Couch stretch", "2 x 60 s / side")
      ];
    case "Rest":
      return [
        row("—", "Optional walk", "20-40 min, easy")
      ];
    default: {
      const runDose = RUN_DOSE[session];
      if (!runDose) throw new RangeError(`Unknown session ${session}`);
      return [
        row("W", "Dynamic warm-up", "10 min"),
        row("A", session, runDose),
        row("C", "Cool-down walk", "5-10 min"),
      ];
    }
  }
}

/** One-line purpose shown under the session title (§E). Test sessions share their strength day's intent. */
export function sessionIntent(session: string): string {
  switch (session) {
    case "Lower strength":
    case "Squat 3RM test":
      return "Main lift first while fresh, then single-leg work and a short sled finisher.";
    case "Upper strength":
    case "Bench & pull test":
      return "Horizontal and vertical pull balanced against every press.";
    case "Full-body power":
      return "Low reps, full rest. Stop each set while the reps are still fast.";
    case "Mobility":
      return "Floor-based flow to keep hips and upper back moving between hard days.";
    case "Rest":
      return "Recovery is training. A walk is welcome, nothing more.";
    default:
      return "Aerobic work that supports the lifting instead of competing with it.";
  }
}
