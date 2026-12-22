# Documentation Guild

> Applies to: all Quests
> Note: the "Post-incident documentation" rule below applies only to
> Quests with a deploy target (web-app, api, mobile), matching the Monitoring
> Guild's own scope — a CLI/script Quest has no running incident to write
> up.
> Status: active

## Purpose
Defines how a Quest documents itself once it exists: the minimum shape of
its README, when a decision made during implementation earns a standalone
Architecture Decision Record instead of living only in the Quest Brief,
how an incident gets written up after the fact, and when code needs a
comment versus when the code should simply read clearly on its own. This
Guild also closes the Monitoring Guild's "Post-incident documentation
format" item (Out of scope), which named this Guild as the eventual
owner. Consulted by Scribe on every `/quest-ship` run — repeatable and
on-demand, not a single final step (AI/Agents Guild, "Orchestration
model — three Quest-phase skills") — and by any agent, most often Ops,
that needs to write an ADR or an incident doc at the point the underlying
decision or incident actually happens, rather than waiting for the next
`/quest-ship` run.

## Rules

### Annexes
Rules needed only in specific situations live in `guilds/documentation/`; read
an annex when its trigger applies. A reference to a section of this
Guild by name resolves to the file below.

- **`post-incident.md`** — writing up an incident. Sections:
  "Post-incident documentation".
- **`scope-and-maturity.md`** — proposing a change to this Guild.
  Sections: "Out of scope", "Enforcement maturity".
- **`changelog.md`** — this Guild's version history.

### README format
Every Quest ships a `README.md` at its root with these sections, in
order. A section is omitted only when it plainly doesn't apply (e.g. no
"Deployment" section for a CLI/script Quest with no deploy target, per
the Ops/Infra Guild's own applicability line; no "Accessibility" section
for a Quest with no UI, per the UX/Frontend Guild's own applicability
line):
1. **Title + one-line description** — what the Quest does, in one
   sentence. Below it, once the Quest has shipped, a short **What it
   does** list: one line per user-visible capability live in the latest
   deploy, added by Scribe at each `/quest-ship` for that deploy's
   `featuresIncluded`. It links nothing out; the Feature Briefs hold
   the detail. Why: after a few deploys, the one sentence no longer
   tells a reader what they can actually do with the app (storva).
2. **Quest Brief link** — a pointer to the Quest's own requirements
   document (e.g. `docs/quest-brief.md`), not a restatement of it. The
   Quest Brief is the source of truth for *what* was requested; the
   README is not a second copy that can drift out of sync with it.
3. **Getting started** — prerequisites, install command, required
   environment variables (referencing `.env.example`, per the Ops/Infra
   Guild), and the command to run the Quest locally. When this Quest
   depends on another application that doesn't exist yet, this section
   also says so plainly and points at `mocks/` and
   `docs/integration-contract.md` (Architecture Guild, "External
   dependencies — mocking and the integration contract") — a developer
   running this Quest for the first time needs to know upfront that
   they're looking at fixture data, not a second copy of what those
   files already explain in full.
4. **Available scripts** — the lint, test, and build commands (Code
   Style and Testing/QA Guilds), so a reader doesn't have to open
   `package.json` to find them.
5. **Deployment** — the production URL if one exists, and a one-line
   note that every PR gets its own preview deployment (Ops/Infra Guild).
   Omitted for Quests with no deploy target.
6. **Architecture notes** — a pointer to `/docs/adr/` if the Quest has
   any ADRs (see below), rather than re-explaining structure the
   Architecture Guild already standardizes.
7. **Accessibility** — a pointer to `docs/accessibility.md`, not a
   restatement of the WCAG baseline or score history it holds (UX/
   Frontend Guild's "Accessibility documentation" rule) — same
   source-of-truth discipline as the Quest Brief link above, one level
   down. Present only for Quests with a UI, matching that Guild's own
   `appliesTo` scope in `guilds/manifest.json`; omitted entirely for any
   Quest type with no UI.
> Enforcement: automated (custom) — a scaffold script generates the
> README with these headings already in place, including conditionally
> omitting "Deployment" and "Accessibility" based on the Quest's declared
> type; a CI check can verify the headings still exist. Whether the
> content under each heading is actually accurate and useful is
> agent-reviewed.

### Incremental updates — Scribe's cadence at `/quest-ship`
The section above defines what the README (and the other documents this
Guild governs) must *contain*. This rule defines *when* and *how* Scribe
touches them, which is no longer "once, at the end" — `/quest-ship` is
repeatable and on-demand (AI/Agents Guild, "Orchestration model — three
Quest-phase skills"), so Scribe's documentation pass runs that many times
over a single Quest's life, not once.
- **Scope each pass to that deploy's features, not the whole Quest.** On
  every `/quest-ship` run, Scribe reads that run's own
  `.quest-progress.json` `deploys` entry — specifically its
  `featuresIncluded` field (AI/Agents Guild, "`.quest-progress.json` —
  schema for the three-phase model") — and reviews the README and other
  governed docs strictly in light of *those* features. A feature already
  covered by a prior `/quest-ship` run's update is not re-examined just
  because this run also happens to touch a related area; a feature not in
  this run's `featuresIncluded` is out of scope for this pass entirely,
  even if it's sitting `done` in the backlog waiting for a future deploy.
- **Update in place, don't rewrite from scratch.** Each pass is a diff
  against the README's current state — add or amend only what changed as
  a result of the features this deploy actually included (a new script in
  "Available scripts," a newly relevant "Deployment" section on a Quest's
  first-ever `/quest-ship`, and so on). Sections untouched by this
  deploy's features are left exactly as the previous pass left them,
  never regenerated wholesale.
- **Never write as if this is the last `/quest-ship` the Quest will see.**
  The README always describes the Quest as of the most recent deploy —
  "true as of now," not "final" — since further `/quest-ship` runs, each
  covering more of the backlog, are the expected norm, not an edge case.
- **This does not change "README format" above.** The required sections,
  their order, and what each one must contain are unchanged; only the
  cadence and the scope of any single update to them are.
> Enforcement: agent-reviewed — whether a given pass actually stayed
> scoped to that deploy's `featuresIncluded`, versus drifting into an
> unrelated full rewrite or missing a section a shipped feature actually
> changed, is a judgment call for whichever human reviews that
> `/quest-ship` run's Checkpoint (AI/Agents Guild).

### ADR format — when a decision earns one
An Architecture Decision Record captures a decision made *during*
implementation — `/quest-embark`'s scaffold, or any `/quest-forge
<feature>` invocation's implementation and review (AI/Agents Guild,
"Orchestration model — three Quest-phase skills") — that a future reader
of the code could not reconstruct just by reading the Quest Brief, the
relevant Feature Brief, or the diff. Not every implementation decision
qualifies — most don't.

Use this test, in order:
1. **Does it describe what to build, already decided in the Quest Brief
   (approved at `/quest-embark`'s Checkpoint) or in the relevant Feature
   Brief (written by that feature's `/quest-forge` invocation)?** → It
   already belongs in one of those documents. Do not duplicate it as an
   ADR.
2. **Is it a deviation from a Guild default** — the Architect choosing a
   different stack, database, or structural pattern than the Architecture
   or Data Guild's default — **that was flagged and confirmed at a
   Checkpoint**, per the AI/Agents Guild's authority boundary for the
   Architect role? → Write an ADR. The confirmation already happened in
   conversation; the ADR is what keeps the reasoning attached to the code
   after that conversation is gone.
3. **Is it a choice among real technical alternatives with a tradeoff**
   (not just "which is the default," since the core Guilds already fixed
   those) **made during implementation, and reversing it later would be
   costly or non-obvious**? → Write an ADR.
4. **Otherwise** — the decision is reversible, low-stakes, or already
   obvious from reading the code and its types → no ADR. If the WHY still
   isn't obvious from the code, a single code comment is enough (see
   "Code documentation" below); most decisions need neither.

An ADR is not a substitute for a `guild-proposals/` entry, and the two
are not mutually exclusive: an ADR records a decision specific to *this*
Quest; a proposal records a candidate rule that would generalize to other
Quests (AI/Agents Guild's "Logging a `guild-proposals/` entry"). The
same decision can warrant both — write the ADR for this Quest's record,
and separately apply the generalization test to decide if it also belongs
in the proposal log.

An ADR an agent writes starts as `Proposed`: no agent marks its own
decision `Accepted`. When the developer approves the Checkpoint that
covers it, the orchestrating skill sets it to `Accepted` and adds one
line under Status: "Confirmed by the developer at <skill, agent>
Checkpoint, <date>." For content moved from a document already approved,
the line names the Checkpoint that approved the move and adds "(moved;
first approved at <skill>)", wrapped at 100 characters. An ADR never
says `Accepted` while it is still waiting for that review.

Format, stored at `/docs/adr/NNNN-short-title.md` (zero-padded sequential
number, e.g. `0001-use-sqlite-for-cache.md`):
```markdown
# ADR NNNN: <title>

## Status
Proposed | Accepted | Superseded by ADR-000X

## Context
<what situation forced this decision, and what was actually at stake>

## Decision
<the decision itself, stated plainly>

## Consequences
<what this makes easier, what it makes harder, what it forecloses>
```
> Enforcement: agent-reviewed for whether a given decision clears the
> bar above; automated (custom) for file placement and sequential
> numbering (a script checks `/docs/adr/` files are numbered without
> gaps or duplicates). The `Proposed` → `Accepted` flip is
> agent-reviewed: Scribe flags an `Accepted` ADR with no confirmation
> line.

When a later Feature Brief refines an accepted ADR (a path, a name, a
limit) without reversing it, the ADR's decision text stays and gets a
dated note naming the feature and what changed; a new ADR is written only
when the decision itself is reversed (quest-ledger).
> Enforcement: agent-reviewed.

### Code documentation
This Guild does not introduce a separate commenting policy — it applies
the Code Style Guild's "no dead code" rule and general philosophy
(comment the WHY, never the WHAT) to the specific question of when a
comment is required at all:
- A comment is warranted only when it captures something the code itself
  cannot: a hidden constraint, a subtle invariant, a workaround for a
  specific bug, or behavior that would genuinely surprise a reader.
- A comment that restates what well-named identifiers and types already
  say is not documentation — it's noise, and it rots the moment the code
  changes underneath it.
- **`/lib` doc-comments** — an exported function in `/lib` (the pure
  business logic layer consumed by both UI and tests, per the
  Architecture Guild) gets a brief JSDoc comment only when its contract
  isn't fully captured by its name and TypeScript types alone — e.g. a
  precondition the caller must uphold, a non-obvious edge case in its
  return value, or the unit of a numeric value. This documents the
  contract, not the implementation.
- The Code Style Guild's language policy applies without exception:
  every comment and doc-comment is in English, same as code and commit
  messages (master spec, section 8).
> Enforcement: agent-reviewed — Warden's existing checklist (Code Style
> Guild), applied inside every `/quest-forge <feature>` invocation, is
> extended to flag both a missing comment where the WHY is genuinely
> non-obvious, and a comment that only
> restates the code.

### Applicability to the guildhall repository itself
This Guild's rules describe how a *Quest* documents itself; they do not
govern the guildhall repository's own documentation (this file, `spec.md`,
or any other Guild). Guildhall's self-documentation is produced by the
interactive Guild-authoring process already described in the AI/Agents
Guild — a prompt describing the change, a draft, human review and
revision, human approval before commit — which already satisfies the
same intent this Guild exists for, the same way that process is carved
out of the AI/Agents Guild's "Editing an active Guild" rule. There is no
separate guildhall-specific documentation standard to define here; the
existing authoring process already is one.
> Enforcement: agent-reviewed — the same judgment the AI/Agents Guild
> already applies to that authoring loop.

## Proposal log
See the master spec, section 6.

## Changelog
See `guilds/documentation/changelog.md`.
