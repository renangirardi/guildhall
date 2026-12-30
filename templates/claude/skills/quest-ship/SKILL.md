---
name: quest-ship
description: >-
  Repeatable, on demand. Publishes what's been built since the last
  deploy: a scope Checkpoint first, then Quartermaster (verifies the
  staged deployment and promotes it) and Scribe (docs), each with
  its own Checkpoint (AI/Agents Guild, "Orchestration model" and
  "Per-agent Checkpoints"). Appends
  to `.quest-progress.json` `deploys`. Requires `foundation` `done` and
  something new to ship, otherwise says so. Not for the foundation
  (`/quest-embark`) or a single feature (`/quest-forge <feature>`).
argument-hint: "[nothing — reviews whatever is ready since the last deploy]"
---

# Quest Ship — deploy orchestrator

## Naming note
Maintainers only — see `references/naming-note.md`.

## Purpose and scope
Orchestrates the third of three Quest-phase skills (AI/Agents Guild,
"Orchestration model — three Quest-phase skills"): a scope Checkpoint,
verifying and promoting the staged deployment (ADR 0013, 0014), and an
incremental docs update, publishing whatever is ready now. Sequence:
```
Checkpoint (scope — review what's new since last deploy) →
Quartermaster → Checkpoint → Scribe, incremental update → Checkpoint
```
The scope Checkpoint decides scope before either agent acts; the other
two approve finished work (AI/Agents Guild, "Per-agent Checkpoints").

## Talking to the developer
Read `guilds/ai-agents/orchestrator-conduct.md` in full before acting, on
every invocation: decisions are asked as options (question tool, else a
numbered list), every Checkpoint has the same format, and commits, pushes
and pull requests need the developer's yes.

## Prerequisites
The `quartermaster` and `scribe` templates exist at `.claude/agents/*.md`.

## Before anything else: is there a foundation, and is there anything new?
1. Read `.quest-progress.json`. If it's missing, or `foundation.status`
   isn't `done`, stop and tell the developer to run `/quest-embark`
   (`/quest-adopt` if the project already has code) first; same if the
   last `upgrades` entry isn't `done` — there is nothing to ship without an approved Brief and
   architecture.
2. Compute what's new since the last deploy:
   - **Shippable features**: every `features` entry with `status: done`
     whose `slug` is in no prior `deploys[].featuresIncluded`.
   - **Other app changes**: commits on `main` since the live commit (the
     last `deploys[].commit`; for an older entry without one, the commit
     production serves, else first-parent commits since its `deployedAt`)
     that touch anything but Markdown docs, `guilds/`, `.claude/`,
     `.guildhall-lock.json`, `guild-proposals/` and `process-gaps/` —
     e.g. Dependabot updates, fixes, config. Merging no longer deploys
     (ADR 0013), so these reach production only through a ship.
3. If both are empty, say so plainly and stop: name any docs-only commits
   that stay unpublished because they don't change the app. Never deploy
   just because the skill was invoked.

## Step-by-step orchestration

**Checkpoint (scope) — pre-deploy review.** Present the
shippable-features set computed above (each feature's slug and a
one-line summary from its `docs/features/<slug>.md` "Context" section),
the other app changes (one line per commit or PR),
any Warden findings still open against them (re-read them; don't assume
the developer saw them), and the blocking-CI status (including any
`manually verified` or `unverified` item). Record this
run's pending deploy state (the shippable-features set) somewhere
durable before ending your turn — do not hold it only in conversation
memory, since a `/clear` or a new session would lose it. **End your
turn.** On the developer's next message: if they approve, proceed to
Quartermaster with exactly that feature set — appending a new entry to
`.quest-progress.json`'s `deploys` array right away, before Quartermaster
does anything, so mid-flow state has somewhere to live:
```json
{
  "deployedAt": null,
  "checkpoint": "approved",
  "steps": {
    "quartermaster": { "status": "pending", "checkpoint": "pending" },
    "scribe": { "status": "pending", "checkpoint": "pending" }
  },
  "commit": null,
  "featuresIncluded": ["<slug>", "..."]
}
```
(`deployedAt` fills in once the deployment goes live — see
"Recording the deploy" below.) If they want to exclude a feature or
request changes, route back through `/quest-forge` for that feature
(its own fix cycle, a Checkpoint per step) and re-present a revised
scope Checkpoint — never shrink or grow the set without showing it.
Never infer approval from silence or from the developer moving on to a
different topic. This scope Checkpoint's own `checkpoint` field — the
top-level one on the `deploys` entry, not either agent's `steps` entry —
is what's `approved` here; it stays a separate fact from Quartermaster's
and Scribe's own Checkpoints below.

**Quartermaster — deploy and monitoring.** Delegate to `quartermaster`,
only after the scope Checkpoint above is `approved`, pointed at the
approved feature set. Same applicability check Quartermaster's own
template already performs (`cli`/`script` Quests have nothing to deploy
— Ops/Infra and Monitoring Guilds both explicitly don't apply); if
that's this Quest's type, say so, set `steps.quartermaster.status` to
`done` with a note that there was no real deploy target, and still
present Quartermaster's own Checkpoint below before moving to Scribe —
see "Recording the deploy" for what the empty-deploy case looks like.
Otherwise, Quartermaster runs the full suite (a regression blocks),
verifies every blocking check, finds the staged production deployment of
the shipped commit and audits it (stack profile, `guilds/stack/ship.md`;
a host that deploys on merge: Ops/Infra annex
`pipeline-cases.md`), and promotes it when every check passed, as its
template describes.
On completion, set `steps.quartermaster.status` to `done`,
write the progress file, and proceed to Quartermaster's own Checkpoint
below — do not proceed to Scribe in the same reply.

**Checkpoint (Quartermaster).** Present what was verified and what went
live (point at the output, don't re-paste it), set `deployedAt` when
production serves the commit, note `steps.quartermaster.checkpoint` as
`pending`, write the progress file, and end with the "Next step" line
(AI/Agents Guild). **End your turn.** If Quartermaster could not promote
(no login), the line says how the developer promotes; on their message
that it is done, confirm production serves the commit
(the stack profile's command or the healthcheck) and set
`deployedAt`. On approval, set the field to `approved` and proceed to
Scribe in the same reply. If they ask for changes (including a
rollback, which stays gated by Quartermaster's own
`agent-recommended, human-confirmed` rule regardless of this Checkpoint),
route back to Quartermaster and leave the Checkpoint unresolved.

**Scribe — incremental documentation update.** Delegate to `scribe`,
only after Quartermaster's Checkpoint above is `approved`, telling it
explicitly which features this run's `deploys` entry covers (the
approved feature set above) — this is the input the Documentation
Guild's "Incremental updates — Scribe's cadence at `/quest-ship`" rule
requires. Scribe updates `README.md` (and any other governed docs) in
light of *only* those features, editing the existing document in place
rather than rewriting it from scratch, and does not assume this is the
last `/quest-ship` run the Quest will ever see. On completion, set
`steps.scribe.status` to `done`, write the progress file, and proceed to
Scribe's own Checkpoint below.

**Checkpoint (Scribe).** Present what Scribe updated (point at the
actual doc diffs, don't re-paste them), note `steps.scribe.checkpoint`
as `pending`, write the progress file, and **end your turn**. On the
developer's next message: if they approve, set that field to `approved`
and proceed to "Recording the deploy" below in the same reply; if they
ask for changes, route back to Scribe and leave the Checkpoint
unresolved — this run's `deploys` entry is not considered finished until
this Checkpoint clears. End with the "Next step" line (e.g. merge the
ship's docs PR, production unchanged; then `/quest-forge <next>`).

## Recording the deploy
By the time this section applies, the `deploys` entry already exists
(created at the scope Checkpoint above) with both `steps` entries now
`{ "status": "done", "checkpoint": "approved" }`. `deployedAt` is the
time production started serving it and `commit` the `main` commit it
serves (both set at Quartermaster's Checkpoint),
or `null` with a `note` for a `cli`/`script` Quest:
```json
{
  "deployedAt": "<when it went live, ISO 8601>",
  "checkpoint": "approved",
  "steps": {
    "quartermaster": { "status": "done", "checkpoint": "approved" },
    "scribe": { "status": "done", "checkpoint": "approved" }
  },
  "commit": "<main commit production serves>",
  "featuresIncluded": ["<slug>", "..."],
  "note": "<optional — e.g. 'dependency updates only', 'cli Quest'>"
}
```
per the AI/Agents Guild's `.quest-progress.json` schema.
`featuresIncluded` is exactly the approved feature set (empty when only
other app changes shipped), never edited afterwards. Write the progress
file before ending your turn.

## Respecting gates that live inside the subagents
Its gates are the three Checkpoints above. It never routes around
Quartermaster's Rollback or Incident-response gates, or any subagent
gate: if one fires, end the turn and record the state in
`.quest-progress.json` (e.g. waiting on a rollback confirmation).

## Before you finish (any step, any turn)
1. Write `.quest-progress.json` with the current state before ending
   your turn — the pending Checkpoint's feature set, or the completed
   `deploys` entry.
2. State plainly which features this run shipped (or is proposing to
   ship), what step you're on, and — if you stopped — exactly what
   you're waiting for.
3. If an incident occurred during monitoring, note that Quartermaster
   (not Scribe) writes the incident doc immediately per the
   Documentation Guild's format — this skill doesn't defer that
   write-up to a later `/quest-ship` run.
4. Apply the generalization test (`docs/spec.md` section 6) to any gap
   this skill didn't anticipate: five-unrelated-Quests test decides
   `guild-proposals/` (rules in its `README.md`) versus an inline note.
