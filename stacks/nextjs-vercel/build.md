# Stack profile: Next.js on Vercel — Build

> Holds: framework, folders, lint, naming and persistence.
> Read by: Loremaster, Artificer and Warden.
> Principles live in the Guilds; this file holds only what is specific
> to this stack (ADR 0015).

## Read only when needed
- **`lint-config.md`** — scaffolding a Quest or changing its lint config.
  Sections: "ESLint", "dependency-cruiser", "Pure folders: globals too".
- **`offline-pwa.md`** — the Quest Brief requires the app to work
  offline or be installable.

## Framework
- Next.js (App Router) + TypeScript, validated in the MVP (master spec,
  section 9).
- Next.js API Routes are the default for server-side logic: a second
  deployable service adds operational overhead for problems a single
  Next.js app already solves (Architecture Guild, "Default stack").
> Enforcement: agent-reviewed.

## Folders
Roles are defined in the Architecture Guild, "Folder structure".
- `/app` — UI: routes and pages (App Router).
- `/components` — UI: reusable components.
- `/lib` — pure logic: no UI, no React imports. Sub-folders that wrap a
  browser API or a data store (e.g. `/lib/platform`, `/lib/db`) are
  allowed, still with no React.
- `/hooks` — only when the Quest has custom hooks: thin React hooks that
  bridge `/lib` to the UI, holding no business rules.
- `/testing` — only when suites share helpers or fakes.
- Tests are co-located: `.test.ts` / `.test.tsx` next to the source file.
> Enforcement: automated (custom) — a setup script checks these
> directories exist after scaffold (`/hooks` and `/testing` are optional).

## Module boundaries
Checked with `dependency-cruiser`: no circular imports, `/lib` never
imports from `/components`, `/app` or `/hooks`, and `/hooks` never from
`/components` or `/app`. Config: `lint-config.md`.
> Enforcement: automated — `depcruise` as its own blocking CI step
> (Ops/Infra Guild); `/lib` violations fail the `lib-stays-pure` rule.

## Client vs Server Components
Mark a component `"use client"` only where interactivity (state, event
handlers, browser-only APIs) is required. Everything else defaults to a
Server Component.
- **Why**: less JavaScript shipped to the browser, and data fetching on
  the server without an extra round trip. `"use client"` "just in case"
  opts a whole subtree out of that benefit.
- A size budget for a new client-side library counts one copy per route
  chunk that imports it, measured after `next build`, not once per app.
> Enforcement: agent-reviewed.

## Lint and format
- ESLint with `eslint-config-next`, plus `eslint-config-prettier` to
  disable formatting rules that would conflict with Prettier (the MVP hit
  that conflict; neither tool flags it on its own).
- **Why `eslint-config-next` as the base**: a maintained baseline (React
  hooks rules, basic accessibility checks) at no setup cost.
- Prettier, with this config committed to the repo:
  `{ "semi": true, "singleQuote": false, "trailingComma": "all", "printWidth": 80 }`
- Size limits run as ESLint `max-lines` and `max-lines-per-function`.
> Enforcement: automated — `eslint` + `prettier --check` in CI (Ops/Infra
> Guild's pipeline, steps 4-5); both are in that Guild's blocking list.

## Naming
Adds to the Code Style Guild, "Naming conventions".
- **Components**: PascalCase (`Calculator.tsx`), one component per file.
  - **Why PascalCase**: the React convention; tells a component from a
    function or hook at a glance.
  - **Why one per file**: the file name states the component name, so
    `/components` can be scanned by name without opening files.
- Files under `/app` follow the App Router's fixed naming (`page.tsx`,
  `layout.tsx`, `route.ts`); the framework decides those names.
> Enforcement: automated — ESLint naming rules where available; "one
> component per file" is agent-reviewed (Code Style Guild, "Enforcement
> maturity").

## Persistence
Not here yet: the Data Guild still holds the database and ORM rules until
ADR 0015, step 5.
