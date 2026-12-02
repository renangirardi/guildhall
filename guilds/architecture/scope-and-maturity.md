# Architecture Guild — Scope and enforcement maturity

> Annex of `guilds/architecture.md` (see its "Annexes" index). Read when:
> proposing a change to this Guild.
> A section cited as "above" or "below" may live in `guilds/architecture.md` or
> another annex; its "Annexes" index says where.

## Out of scope

**Real gap, not a conscious decision:** the manifest lists this Guild as
applying to `cli` and `script` Quests, but the content only covers
web-app/api Quests on the default Next.js stack:
- **Default stack for cli and script Quests** — no default (runtime,
  language, entry-point convention) has been chosen for a cli or script
  Quest; "Default stack" above only names Next.js + TypeScript.
- **Folder structure for non-web-app Quest types** — only the web-app
  layout is defined; a CLI Quest's default layout isn't standardized.

Both are silent only because no Quest of that type has been built yet,
not because narrowing scope here was a deliberate call — the same kind of
honestly-labeled gap as the `tsc` ownership question this Guild just
closed in the Ops/Infra Guild, before it was closed. Worth a
`guild-proposals.md` entry once a cli or script Quest is actually
attempted, rather than guessed at now with no real Quest to validate
against.

**Conscious minimum-scope decisions**, by contrast — deliberately not yet
covered:
- **Monorepo / multi-package structure** — every Quest so far is a single
  deployable app; no workspace tooling (Turborepo, Nx, pnpm workspaces)
  is standardized.
- **State management library** (Redux, Zustand, Jotai, etc.) — not
  opinionated; a Quest that needs one states it in its own Quest Brief.
- **API contract conventions beyond "use Next.js API Routes"** (REST
  resource naming, versioning, GraphQL, tRPC) — this Guild defines
  *where* server-side logic lives, not the shape of the contract itself.
  "External dependencies — mocking and the integration contract" above
  narrows this only for the specific case of *another, unbuilt* Quest
  this one depends on — it does not define conventions for the shape of
  an API this Quest itself exposes to others, which stays out of scope
  here.
- **UI component/design system standard** — the UX/Frontend Guild is now
  active and has answered this: a design system stays deliberately out of
  its own scope too, starting with tokens only until a component repeats
  consistently across 2-3 Quests with a UI (see that Guild's "Out of
  scope," "Design system / reusable component library"). This Guild
  stops at the Client/Server Component boundary, not visual component
  structure, and that boundary is unchanged by the UX/Frontend Guild's
  answer.

These four are candidates for a future revision of this Guild once real
Quests surface a concrete need, not something to re-propose from scratch
via `guild-proposals.md` — that generalization test already passed when
this Guild was scoped.

## Enforcement maturity
The "Separation of concerns" dependency-cruiser rule is the clearest
maturity candidate: it already runs as an `automated (custom)` check today
but is deliberately flagged for agent review rather than a hard CI block,
per its own Enforcement line — promoting it to a hard failure is a tooling
decision away, not a redesign, once its false-positive rate is proven low
across a few real Quests. "Default stack," by contrast, is a weaker
candidate: whether a stated deviation is actually *justified* depends on
reading the Quest Brief's stated reason, the same judgment call the Data
Guild's equivalent "Default database" rule makes — though whether a reason
was stated at all, versus silence, is a mechanical presence check that
could be scripted well before that judgment ever automates.
