import { describe, expect, it } from "vitest";
import { coaches, getAllCoachSlugs, getCoach } from "./coaches";
import { getAllGuideSlugs, getGuide, guides } from "./guides";
import { programs } from "./programs";
import { getAllSessionSlugs, getSession, librarySessions } from "./sessions";

const programSlugs = programs.map((p) => p.slug);

describe("content data", () => {
	it("has 6 sessions, 2 guides and 4 coaches with unique slugs", () => {
		expect(new Set(getAllSessionSlugs()).size).toBe(6);
		expect(new Set(getAllGuideSlugs()).size).toBe(2);
		expect(new Set(getAllCoachSlugs()).size).toBe(4);
	});

	it("looks content up by slug", () => {
		expect(getSession("kettlebell-emom")?.minutes).toBe(15);
		expect(getGuide("deload-week")?.readMin).toBe(4);
		expect(getCoach("kenji-arai")?.name).toBe("Kenji Arai");
		expect(getSession("nope")).toBeUndefined();
	});

	it.each(librarySessions.map((s) => [s.slug, s] as const))(
		"session %s has rows and a real coach",
		(_slug, session) => {
			expect(session.blocks.length).toBeGreaterThan(0);
			if (session.coach) expect(getCoach(session.coach)).toBeDefined();
		},
	);

	it.each(guides.map((g) => [g.slug, g] as const))(
		"guide %s has a real author and resolvable related links",
		(_slug, guide) => {
			expect(getCoach(guide.author)).toBeDefined();
			expect(guide.sections).toHaveLength(4);
			for (const slug of guide.related) {
				expect(Boolean(getGuide(slug)) || programSlugs.includes(slug)).toBe(true);
			}
		},
	);

	it.each(coaches.map((c) => [c.slug, c] as const))(
		"coach %s points at real programs, sessions and guides",
		(_slug, coach) => {
			expect(coach.portrait.alt).toBe(`Portrait photo of Coach ${coach.name}`);
			for (const slug of coach.programs) expect(programSlugs).toContain(slug);
			for (const slug of coach.sessions) expect(getSession(slug)?.coach).toBe(coach.slug);
			for (const slug of coach.guides) expect(getGuide(slug)?.author).toBe(coach.slug);
		},
	);
});
