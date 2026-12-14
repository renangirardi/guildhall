# Architecture Guild — Codebase map format

> Annex of `guilds/architecture.md` (see its "Annexes" index). Read when:
> writing, updating or reviewing a Quest's `docs/codemap.md` or
> `docs/architecture.md`.
> A section cited as "above" or "below" may live in `guilds/architecture.md` or
> another annex; its "Annexes" index says where.

## Format
`docs/codemap.md` has exactly these sections, in order ("Features" only
when its rule below applies):

```markdown
# Codemap

> Index of the codebase, not documentation of it: the code is the source
> of truth. Updated <YYYY-MM-DD> by <agent>.

## Modules
| Path | Responsibility | Depends on |
|---|---|---|
| `lib/pricing/` | Computes order totals from line items | `lib/money/` |
| `lib/money/` | Integer-cents money type and rounding | — |
| `components/cart/` | Cart UI | `lib/pricing/` |

## Features
- `checkout` — `lib/domain/order.ts`, `components/CheckoutForm.tsx`
- (shared) — `components/Dialog.tsx`, `lib/domain/money.ts`

## Entry points
- `app/page.tsx` — home route

## External boundaries
- `mocks/` — fixtures standing in for <service> (see
  `docs/integration-contract.md`)
```

## Rules for each section
- **Every row within 100 characters** (`guildhall check`): a table row
  can't wrap, so shorten the text — a module's details live in its code.
- **Modules** — one row per module (a folder with one responsibility),
  in dependency order where practical: modules others depend on first.
  "Responsibility" is one line with no "and". "Depends on" lists other
  modules of this Quest only (not npm packages), or "—".
- **Features** — required when a module is a flat folder with more than
  20 source files directly in it, tests not counted: a row naming only
  that folder doesn't tell an agent what to open. One item per built
  feature, by its backlog slug, with the main files in such folders: the
  ones to open first, not all of them. Files several features use go under
  `(shared)`, once. Features that predate AetherForge use their backlog
  entry's slug. Over the map's limit, list fewer files per feature. No
  file is moved for this rule; splitting the folder by feature ends it.
- **Entry points** — where execution starts: routes for a web-app,
  handlers for an api, the command file for a cli, the main file for a
  script. These are the places to start reading when a task names a
  behavior rather than a module.
- **External boundaries** — every place the Quest talks to something
  outside itself (database, external API, mocks). Omit the section if
  there are none.
- Every line stays within 100 characters (same limit as every agent-read
  file), so keep responsibility lines short and paths relative to the
  Quest root.

## Planned modules
At `/quest-embark`, before the scaffold exists, Loremaster lists the
modules the architecture plans for, marked `(planned)` after the path.
Artificer removes the mark when the module is created, and removes the
row if the module is dropped.

## Size of `docs/architecture.md`
At most 300 lines of 100 characters. Every later agent reads it, so it
holds the current design only: a confirmed decision with its context and
alternatives is an ADR, linked; the list of modules is the codemap;
deviations found later are `docs/conformance.md`; CI detail is the
workflow. Nothing is dropped to fit: it moves to one of those.
> Enforcement: automated — `guildhall check`. Whether a feature's files are
> the right ones is agent-reviewed (Warden). Evidence: storva, 2026-12-03
> — 544 lines; 48, 37 and 32 files in three flat folders.
