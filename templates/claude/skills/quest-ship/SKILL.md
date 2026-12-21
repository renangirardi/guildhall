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
The scope Checkpoint is pre-work (decides scope before either agent
acts); the other two approve Quartermaster's and Scribe's finished work
(AI/Agents Guild, "Per-agent Checkpoints").

## Prerequisites
Same three-file expectation as the other two skills, for the
`quartermaster` and `scribe` subagent templates at
`.claude/agents/*.md`, plus this file at
`.claude/skills/quest-ship/SKILL.md`.

## Before anything else: is there a foundation, and is there anything new?
1. Read `.quest-progress.json`. If it's missing, or `foundation.status`
   isn't `done`, stop and tell the developer to run `/quest-embark`
   (`/quest-adopt` if the project already has code) first; same if the
   last `upgrades` entry isn't `done` — there is nothing to ship without an approved Brief and
   architecture.
2. Compute the set of **shippable features**: every entry in `features`
   with `status: done` whose `slug` does not already appear in any
   prior `deploys[].featuresIncluded` array. This is the "what's new
   since the last deploy" set this skill's Checkpoint reviews.
3. If that set is empty — every `done` feature has already shipped, and
   nothing new is ready — say so plainly and stop. Do not deploy just
   because the skill was invoked; `/quest-ship` publishes what's ready,
   not "runs regardless." (A Quest with zero prior deploys and at least
   one `done` feature always has a non-empty set the first time this
   runs.)

## Step-by-step orchestration

**Checkpoint (scope) — pre-deploy review.** Present the
shippable-features set computed above (each feature's slug and a
one-line summary from its `docs/features/<slug>.md` "Context" section),
any Warden findings still open against them (re-read from the relevant
`/quest-forge` session if not already durable — the same "don't assume
the developer already saw this" discipline the retired `/quest-flow`
skill's Checkpoints used), and the blocking-CI status (including any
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
  "featuresIncluded": ["<slug>", "..."]
}
```
(`deployedAt` fills in once the deployment goes live — see
"Recording the deploy" below.) If they want to exclude a feature or
request changes, route back through `/quest-forge` for that feature
(which now runs its own fix-retry cycle with a Checkpoint after every
step, not an unattended loop — AI/Agents Guild, "Per-agent Checkpoints")
and re-present a revised scope Checkpoint — never silently shrink or
grow the feature set without the developer seeing the updated list.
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
the shipped commit and audits it (Ops/Infra annex `vercel-preset.md`,
"Staged production deployments"; a host that deploys on merge:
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
(`vercel ls --environment production` or the healthcheck) and set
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
time production started serving it (set at Quartermaster's Checkpoint),
or `null` with a `note` for a `cli`/`script` Quest:
```json
{
  "deployedAt": "<when it went live, ISO 8601>",
  "checkpoint": "approved",
  "steps": {
    "quartermaster": { "status": "done", "checkpoint": "approved" },
    "scribe": { "status": "done", "checkpoint": "approved" }
  },
  "featuresIncluded": ["<slug>", "..."],
  "note": "<optional — e.g. 'cli Quest, no real deploy target'>"
}
```
per the AI/Agents Guild's `.quest-progress.json` schema.
`featuresIncluded` is exactly the approved feature set from the scope
Checkpoint — never retroactively edited to include a feature forged
after this deploy ran (AI/Agents Guild, same schema section: "it does
not retroactively include features forged after that deploy already
ran"). Write the progress file before ending your turn.

## Respecting gates that live inside the subagents
Same rule as the other two skills: this skill's own gates are the scope
Checkpoint and the two per-agent Checkpoints above. It does not route
around Quartermaster's Rollback or Incident-response
`agent-recommended, human-confirmed` gates, or any other subagent gate —
if one fires mid-invocation, let the turn end there and record state in
`.quest-progress.json` (e.g. this run's deploy still pending, waiting on
a rollback confirmation).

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
