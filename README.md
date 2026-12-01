# KINETIC

A monochrome, editorial fitness platform: training programs, an exercise library, a focused workout player and a progress dashboard. It is a design and engineering portfolio piece, built with Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind v4 and React Three Fiber.

## Features

- **Programs:** periodised plans with week/day views. "Start program" enrolls you and opens the first session due.
- **Exercise library:** filters, a body map, and an "add to workout" draft.
- **Workout player** (`/workout`): every session source runs here. It has a set tracker, a rest timer that survives a sleeping tab, resume after a reload, and a completion summary with new PRs.
- **My Progress** (`/progress`):
  - KPIs, a weekly volume chart, a consistency heatmap, personal records and a weekly check-in
  - a "Load demo data" button to try it with sample data
- **Content:** library sessions, guides with a scroll-spy table of contents, and coach profiles.
- **Onboarding** (`/start`): a 3-step wizard recommends a program. Mock sign-in is at `/sign-in`.

## Architecture

```
session source ──► resolver ──► Session ──► player state machine ──► SessionLog ──► progress selectors
(program day,      lib/sessions            lib/player/machine.ts      lib/logs        lib/progress
 saved workout,                            (pure reducer)              (provider)      (KPIs, charts, PRs)
 draft, library)
```

- **Pure logic lives in `lib/**`.** It has no React and is unit-tested with Vitest. The player reducer gets `Date.now()` from event handlers, so it stays deterministic.
- **Shared state lives in `providers/`** (profile, logs, workouts). It is read through hooks in `hooks/`.
  - Persistence is localStorage, behind the providers.
  - A backend can replace it without touching the pages.
- **Server vs client:**
  - Program and library sessions resolve on the server, and a miss returns 404.
  - Drafts and saved workouts resolve on the client, once storage is ready.
- **Motion** (`app/globals.css` and `hooks/useExitTransition.ts`, `hooks/useCountUp.ts`):
  - It uses CSS keyframes with shared easing and duration tokens.
  - Exits keep the old content mounted until its `animationend`.
  - With `prefers-reduced-motion`, there are no transforms, no stagger and no count-ups.

## Trade-offs

- **localStorage instead of a database** keeps the demo zero-setup. Data is per-browser and there's no sync.
- **Mock auth:** the profile is local. Sign-in only sets a name.
- **Client-only data:** pages that read logs render invisible placeholders until storage is ready. That avoids layout shift, at the cost of no server-rendered numbers.
- **Unknown client-resolved sessions** show a not-found screen with status 200, because a status code can't be set after streaming.

## Quality checks

```bash
npx vitest run      # unit and component tests (jsdom for .tsx)
npx tsc --noEmit
npx eslint .
npx next build
```

- `lib/data/links.test.ts` is a dead-link audit. It checks every internal href against the real routes and content slugs.
- `/workout`, `/progress` and `/start` were checked with axe (WCAG 2.2 AA plus best practices). There was no horizontal scroll at 360, 390, 768, 1024 or 1440px.

## Next ideas

- A real backend: Route Handlers plus SQLite or Postgres, behind the existing providers.
- Authentication.
- A PWA with an offline player.
- End-to-end tests with Playwright.
- A Three.js hero.

## Development

```bash
npm install
npm run dev   # http://localhost:3000
```
