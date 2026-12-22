# AI/Agents Guild — Output locations

> Annex of `guilds/ai-agents.md` (see its "Annexes" index). Read when:
> an agent is about to write its output, or a Guild needs to say where
>  an agent's output lives.
> A section cited as "above" or "below" may live in `guilds/ai-agents.md` or
> another annex; its "Annexes" index says where.

## Standard agent output locations
Cross-cutting, one level below "Agent roles and decision authority"
above: not *what* an agent decides, but *where* its output lives once
decided. Before this section existed, no Guild named a single answer for
this — calculator-quest, step 3 (Loremaster) used `docs/architecture.md`
by its own convention, with no Guild to point at for that choice. Rather
than fixing that one step in isolation, this section is the single place
every agent's output location is tracked, so the next gap of the same
shape (a new agent, or a step whose output location hasn't been decided
yet) has an obvious list entry to add instead of another one-off Quest
convention.

- **Herald** (Product, `/quest-embark`) — `docs/quest-brief.md`. Defined
  by: Product/Ideation Guild, "Quest Brief format"
- **Herald** (Product, `/quest-embark`) — `docs/feature-backlog.md`.
  Defined by: This row — formalized here as part of the three-phase
  orchestration model. Evidence: process change following
  calculator-quest retrospective, 2026-08-25.
- **Herald** (Product, `/quest-forge <feature>`) —
  `docs/features/<slug>.md` — does not exist before that feature's
  `/quest-forge` invocation. Defined by: This row — same evidence as
  above
- **Loremaster** (Architect, `/quest-embark`) — `docs/architecture.md`.
  Defined by: This row — formalized here; evidence: calculator-quest,
  step 3 (Loremaster). See the Architecture Guild's Purpose for the
  cross-reference back to this section.
- **Loremaster** (Architect, `/quest-embark`) — `docs/codemap.md`, first
  version (planned modules). Updated afterwards by Artificer in every
  change that alters modules. Defined by: Architecture Guild, "Codebase
  map and module granularity"
- **Loremaster** (Architect, `/quest-embark`) —
  `docs/integration-contract.md` — skeleton only; only written at all
  when Herald's intake flagged an external dependency. Defined by:
  Architecture Guild, "External dependencies — mocking and the
  integration contract"
- **Loremaster** (`/quest-embark`, `/quest-adopt`) — `guilds/stack/`,
  only when the lock's `stack` is `custom`. Defined by: Architecture
  Guild, annex `stack-profile.md`
- **Artificer** (Builder, `/quest-embark` (scaffold) + `/quest-forge
  <feature>` (implementation)) — The Quest's own source tree (scaffold +
  feature code) — not a single file. Defined by: Architecture Guild,
  "Folder structure"
- **Artificer** (Builder, `/quest-embark` (scaffold) + `/quest-forge
  <feature>` (per-feature updates)) — `mocks/` (fixture data) and
  incremental entries in `docs/integration-contract.md` — only when this
  Quest has an external dependency. Defined by: Architecture Guild,
  "External dependencies — mocking and the integration contract"
- **Sentinel** (QA, `/quest-forge <feature>`) — Test files co-located
  with the source they test (`*.test.ts` / `*.test.tsx`). Defined by:
  Testing/QA Guild, "File organization"
- **Warden** (Reviewer, `/quest-forge <feature>`) — Not yet standardized
  — a real gap, not a conscious decision. Defined by: —
- **Loremaster, Artificer, Warden** (`/quest-adopt`) —
  `docs/conformance.md`, rewritten by each run (Warden's rows are written
  by the skill). Herald and Loremaster write their `/quest-embark` files
  there too. Defined by: `/quest-adopt`, `state-and-decisions.md`
- **Quartermaster** (Ops, `/quest-ship`) — Deploys are an action, not a
  written artifact. A post-incident write-up, when one is warranted,
  goes to `/docs/incidents/YYYY-MM-DD-short-title.md`. Defined by:
  Documentation Guild, "Post-incident documentation"
- **Scribe** (Docs, `/quest-ship`) — `README.md` at the Quest root, plus
  `/docs/adr/NNNN-short-title.md` for any ADR a given run warrants —
  updated incrementally on every `/quest-ship` run, never written as a
  single final pass. Defined by: Documentation Guild, "README format" /
  "ADR format"

- A row with a "Defined by" Guild is not this Guild's rule to restate —
  it's a pointer to where the actual requirement (format, required
  sections, when the file is written) lives; this list only answers
  *where*, never re-derives *what* goes in it.
- A row marked "not yet standardized" is the same kind of honestly-
  labeled gap this Guild's own "Out of scope" section already uses
  elsewhere — worth a `guild-proposals/` entry once a real Quest
  surfaces a concrete need for it (per "Logging a `guild-proposals/`
  entry", `proposals-and-gaps.md`), not guessed at now.
- Any other Guild that needs to reference where a given agent's output
  lives points back to this list instead of restating the path —
  exactly the pattern the Architecture Guild's "Persistence decisions"
  section now follows for the Architect/Loremaster row.
> Enforcement: agent-reviewed — a script could check that a Quest's
> `docs/quest-brief.md`, `docs/feature-backlog.md`, and
> `docs/architecture.md` exist by the end of `/quest-embark`, and that a
> `docs/features/<slug>.md` exists before that feature's `/quest-forge`
> run is considered complete, but whether an agent chose the *right*
> location for output this list doesn't yet cover is a judgment call
> until that row is filled in.
