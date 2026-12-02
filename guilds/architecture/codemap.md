# Architecture Guild — Codebase map format

> Annex of `guilds/architecture.md` (see its "Annexes" index). Read when:
> writing, updating or reviewing a Quest's `docs/codemap.md`.
> A section cited as "above" or "below" may live in `guilds/architecture.md` or
> another annex; its "Annexes" index says where.

## Format
`docs/codemap.md` has exactly these sections, in order:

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

## Entry points
- `app/page.tsx` — home route

## External boundaries
- `mocks/` — fixtures standing in for <service> (see
  `docs/integration-contract.md`)
```

## Rules for each section
- **Modules** — one row per module (a folder with one responsibility),
  in dependency order where practical: modules others depend on first.
  "Responsibility" is one line with no "and". "Depends on" lists other
  modules of this Quest only (not npm packages), or "—".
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
