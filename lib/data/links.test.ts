import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { coaches, getCoach } from "./coaches";
import * as explore from "./explore";
import { getExercise, exercises } from "./exercises";
import { getGuide, guides } from "./guides";
import * as home from "./home";
import { getProgram } from "./programs";
import * as programs from "./programs";
import { getSession, librarySessions } from "./sessions";
import * as site from "./site";

/**
 * Step 22 dead-link audit: every internal href in the data files and every
 * literal `href="/…"` in the components must resolve to a route, and every
 * slug the content cross-references must exist.
 */
const ROOT = join(__dirname, "../..");

function walk(dir: string, match: (file: string) => boolean): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(path, match);
		return match(entry.name) ? [path] : [];
	});
}

/** "/programs/[slug]" etc., with route groups like "(site)" removed. */
const routes = walk(join(ROOT, "app"), (f) => f === "page.tsx").map((file) => {
	const parts = relative(join(ROOT, "app"), file).split(/[\\/]/).slice(0, -1);
	return "/" + parts.filter((p) => !p.startsWith("(")).join("/");
});

const dynamic: Record<string, (slug: string) => unknown> = {
	"/programs/[slug]": getProgram,
	"/exercises/[slug]": getExercise,
	"/sessions/[slug]": getSession,
	"/guides/[slug]": getGuide,
	"/coaches/[slug]": getCoach,
};

function resolves(href: string): boolean {
	const path = href.split(/[?#]/)[0] || "/";
	if (routes.includes(path)) return true;
	return Object.entries(dynamic).some(([pattern, get]) => {
		const base = pattern.replace("/[slug]", "/");
		const slug = path.slice(base.length);
		return routes.includes(pattern) && path.startsWith(base) && !slug.includes("/") && get(slug) !== undefined;
	});
}

function hrefsIn(value: unknown, out: string[] = []): string[] {
	if (Array.isArray(value)) value.forEach((v) => hrefsIn(v, out));
	else if (value && typeof value === "object") {
		for (const [key, v] of Object.entries(value)) {
			if (key === "href" && typeof v === "string") out.push(v);
			else hrefsIn(v, out);
		}
	}
	return out;
}

describe("dead-link audit", () => {
	it("finds the routes", () => {
		expect(routes).toEqual(expect.arrayContaining(["/", "/progress", "/sessions/[slug]", "/start", "/about"]));
	});

	it("every href in the data files resolves", () => {
		const hrefs = hrefsIn([site, explore, home, programs]).filter((h) => h.startsWith("/"));
		expect(hrefs.length).toBeGreaterThan(20);
		expect(hrefs.filter((h) => !resolves(h))).toEqual([]);
	});

	it('every literal href="/…" in the components resolves', () => {
		const files = walk(ROOT, (f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx")).filter((f) =>
			/[\\/](app|views|layout|components|providers)[\\/]/.test(f),
		);
		const broken = files.flatMap((file) =>
			[...readFileSync(file, "utf8").matchAll(/href="(\/[^"]*)"/g)]
				.map((m) => m[1])
				.filter((href) => !resolves(href))
				.map((href) => `${relative(ROOT, file)}: ${href}`),
		);
		expect(broken).toEqual([]);
	});

	it("content cross-references point at real slugs", () => {
		const refs = [
			...coaches.flatMap((c) => [
				...c.programs.map((s) => `/programs/${s}`),
				...c.sessions.map((s) => `/sessions/${s}`),
				...c.guides.map((s) => `/guides/${s}`),
			]),
			...guides.flatMap((g) => [`/coaches/${g.author}`, ...g.related.map((s) => (getGuide(s) ? `/guides/${s}` : `/programs/${s}`))]),
			...librarySessions.flatMap((s) => (s.coach ? [`/coaches/${s.coach}`] : [])),
			...exercises.flatMap((e) => e.usedIn.map((s) => `/programs/${s}`)),
		];
		expect(refs.filter((h) => !resolves(h))).toEqual([]);
	});
});
