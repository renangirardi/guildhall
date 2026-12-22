# Stack profile: Next.js on Vercel — Test

> Holds: test tools and how each layer is tested.
> Read by: Sentinel; Artificer when scaffolding. Anyone else who runs the
> suite reads only "Running the suite".
> Principles live in the Guilds; this file holds only what is specific
> to this stack (ADR 0015).

## Read only when needed
- **`test-recipes.md`** — tests involving the clock or time zones,
  IndexedDB, `next/navigation`, axe matchers, effect cleanup or slow
  fixtures.
- **`ui.md`** — tests of UI: accessibility checks, modals, keyed controls.

## Running the suite
- Suite: `vitest run --reporter=dot --silent`. Never the `json` or
  `verbose` reporter to the terminal.
- With coverage: add `--coverage --coverage.reporter=text-summary`.
- `--silent` does not mute jsdom's virtual console ("Not implemented"
  messages, e.g. canvas `getContext` from axe's color-contrast rule).
  Stub the missing API in the test setup (e.g.
  `HTMLCanvasElement.prototype.getContext`), and confirm the axe results
  are unchanged after the stub.
- A known defect is marked with `it.fails`.

## Tools
- Vitest is the test runner and assertion library.
- With a UI layer, add `@testing-library/react` and
  `@testing-library/user-event` for component tests — no other component
  testing library unless the Quest Brief states a specific reason.

## Setup (web-app)
- `vitest.config.mts` must resolve the `@/*` path alias already defined
  in `tsconfig.json`: native `resolve.tsconfigPaths: true` where Vite
  supports it, the `vite-tsconfig-paths` plugin otherwise. Never
  re-declare those paths by hand: a copied `paths` map silently drifts
  from `tsconfig.json`.
- `vitest.setup.ts` must import `cleanup` from `@testing-library/react`
  and call it in an explicit `afterEach(() => cleanup())` — without it,
  DOM nodes rendered by one test leak into the next in the same file.
- `vitest.setup.ts` also makes the axe matcher (`toHaveNoViolations`)
  work and type-check (`ui.md`, "Accessibility checks");
  recipe in `test-recipes.md`.
- **Why alias and cleanup are rules**: both gaps broke the same Quest's
  first test runs. Evidence: calculator-quest, step 7 (Sentinel).
> Enforcement: automated (custom) — a setup script checks `vitest` (and
> `@testing-library/react` for web-app Quests) are in `package.json`
> after scaffold, that `vitest.config.mts` sets `tsconfigPaths` or uses
> `vite-tsconfig-paths`, and that `vitest.setup.ts` calls `cleanup()`
> inside an `afterEach` for web-app Quests.

## Coverage
The Testing/QA Guild's threshold is set as Vitest's
`coverage.thresholds.lines`, scoped to `/lib`.
> Enforcement: automated — `vitest --coverage` as a CI job.

## Layers
Adds to the Testing/QA Guild, "Test types by layer".
- **UI (`/components` and `/app`)** — Testing Library: render the
  component, interact through `user-event`, assert on visible output.
- **API routes** — import the route handler and call it directly.
- **Which files need a test** — every `/components` file using
  `useState`/`useReducer` or an `on*` handler prop has a `.test.tsx` in
  the same directory. A hook under `/hooks` with logic of its own has a
  `.test.ts` or `.test.tsx`.
> Enforcement: automated (custom) — a script checks the `/components`
> rule; the `/hooks` one is agent-reviewed.
