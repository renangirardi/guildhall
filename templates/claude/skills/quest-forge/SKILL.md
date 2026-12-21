---
name: quest-forge
description: >-
  Repeatable, once per feature. Orchestrates Herald (Feature Brief
  Mode), Artificer, Sentinel and Warden for one feature (a
  `docs/feature-backlog.md` entry or a new one), with a human
  Checkpoint after every agent, including each Warden fix-retry pass
  (AI/Agents Guild, "Per-agent Checkpoints"). Requires
  `.quest-progress.json` `foundation` to be `done`, otherwise tells the
  developer to run `/quest-embark` first. Not for the foundation
  (`/quest-embark`) or deploying (`/quest-ship`).
argument-hint: "<feature name or slug — from docs/feature-backlog.md, or a new one>"
---

# Quest Forge — single-feature orchestrator

## Naming note
Maintainers only — see `references/naming-note.md`.

## Purpose and scope
Orchestrates the second of three Quest-phase skills (AI/Agents Guild,
"Orchestration model — three Quest-phase skills"): detailing, building,
testing, and reviewing exactly one feature, end to end, then stopping.
Sequence:
```
Herald, Feature Brief Mode → Checkpoint → Artificer → Checkpoint →
Sentinel → Checkpoint → Warden → Checkpoint → present result
```
Every Checkpoint above is a full stop (AI/Agents Guild, "Per-agent
Checkpoints"). If Warden flags something, the fix-retry cycle (Artificer
→ Sentinel → Warden again) gets a Checkpoint after each step too. The
developer sees each agent's result as it happens and decides,
at every Checkpoint, whether to approve moving on or to send the flow
back a step — and, once the feature's own last Checkpoint clears,
whether to forge another feature or run `/quest-ship` to publish what's
ready.

## Prerequisites
Same three-file expectation as `/quest-embark`, for the `herald`,
`artificer`, `sentinel`, and `warden` subagent templates at
`.claude/agents/*.md`, plus this file at
`.claude/skills/quest-forge/SKILL.md`. If any is missing, say so plainly
rather than guessing.

## Before anything else: is the foundation actually done?
Read `.quest-progress.json`. If it's missing, or `foundation.status`
isn't `done`, **stop immediately** and tell the developer to run
`/quest-embark` first (`/quest-adopt` if the project already has code) —
do not attempt to infer a Quest Brief, an
architecture, or a feature backlog that was never actually produced.
`foundation.status` only reaches `done` once every one of its `steps`
entries is itself `{ "status": "done", "checkpoint": "approved" }`
(AI/Agents Guild, "`.quest-progress.json` — schema for the three-phase
model"), so this single check already covers Herald's, Loremaster's, and
Artificer's Checkpoints — no separate check needed here. This is not a
judgment call:
Feature Brief Mode's own Guild rule assumes `type` and the architecture
are already settled (Product/Ideation Guild, "`type` as a default to
confirm ... this rule is Vision-Mode-only"; Architecture Guild,
"Extensibility over premature optimization at `/quest-embark`"), and
proceeding without them means Herald's and Loremaster's work would have
to be guessed at here, which isn't this skill's job.
Also stop if the last `upgrades` entry isn't `done`: `/quest-adopt` first.

## Resolving the feature argument
Before step 1, read `references/feature-argument-and-turn-end.md`:
how to match the argument to a backlog entry or a new feature, and
what every Checkpoint turn-end must contain.

## Step-by-step orchestration

**Baseline.** For a feature with no entry yet, run the full suite once
before Herald, without coverage, and store it as the entry's `baseline`
(`recordedAt`, `passing`, `failing` ids — `guilds/testing-qa/regression.md`,
"Running the suite"). Never rewrite it in the same run,
except after characterization tests are approved (same annex).

**Suite gate (every Checkpoint from Artificer's on).** Each Checkpoint
summary for Artificer, Sentinel and Warden opens with the agent's
"Suite" block (regression annex). A regression, a new failing test, or
an existing test changed without a cited Feature Brief line means the
Checkpoint cannot be approved as-is: say so and offer to route back to
Artificer. The developer may accept a new failing test, never a
regression: record it in the feature's `note` and turn the test into
`it.fails` (regression annex, "Known defects").

**Herald — Feature Brief Mode.** Delegate to `herald`, telling it
explicitly it is running in **Feature Brief Mode** for the one resolved
feature (Product/Ideation Guild, "Herald's two modes"). It produces a
complete, detailed Feature Brief at `docs/features/<slug>.md` — Title,
Context, Scope, Out of scope, Acceptance criteria, Edge cases, Open
questions/assumptions — covering *only* this feature; or a split
proposal (rule 4 of the feature-argument reference).
If the feature was new (not previously in the backlog), Herald adds it
there now, `status: in-progress`. If it already existed as `planned`,
update its status to `in-progress` in `docs/feature-backlog.md`. If this
is the first agent invoked for this feature, add a new entry to
`.quest-progress.json`'s `features` array:
```json
{
  "slug": "<slug>",
  "brief": "docs/features/<slug>.md",
  "status": "in-progress",
  "forgedAt": "<now, ISO 8601>",
  "steps": {
    "herald": { "status": "done", "checkpoint": "pending" },
    "artificer": { "status": "pending", "checkpoint": "pending" },
    "sentinel": { "status": "pending", "checkpoint": "pending" },
    "warden": { "status": "pending", "checkpoint": "pending" }
  }
}
```
per the AI/Agents Guild's `.quest-progress.json` schema. Write the
progress file, then proceed to Herald's own Checkpoint below — do not
proceed to Artificer in the same reply.

**Checkpoint (Herald).** Present a short summary of
`docs/features/<slug>.md` (point at the file, don't re-paste it), flag
anything Herald logged under "Open questions / assumptions", note this
feature's `steps.herald.checkpoint` as `pending`, write the progress
file, and **end your turn**. On the developer's next message: if they
approve, set that field to `approved` and proceed to Artificer in the
same reply (first "Characterizing untested code", regression annex, if
`foundation.origin` is `adopt`); if they ask for changes, route back to Herald and leave the
Checkpoint unresolved.

**Artificer — implementation.** Delegate to `artificer`, only after
Herald's Checkpoint above is `approved`, pointed at the Feature Brief
just written, `docs/architecture.md`, `docs/codemap.md` and
`docs/quest-brief.md`, in **implementation mode** — or, when the entry
has `fixFindings`, in **fix mode**, pointed at those findings only (same
rule for Sentinel). On completion, set this feature's
`steps.artificer.status` to `done`, write the progress file, and proceed
to Artificer's own Checkpoint below.

**Checkpoint (Artificer).** Present Artificer's "Suite" block and impact
list, then a short summary of what it implemented (point at the files),
note `steps.artificer.checkpoint` as `pending`, write the progress file,
and **end your turn**. On the developer's next message: if they approve,
set that field to `approved` and proceed to Sentinel in the same reply;
if they ask for changes, route back to Artificer and leave the
Checkpoint unresolved.

**Sentinel — tests.** Delegate to `sentinel` after Artificer's Checkpoint
is `approved`, pointed at this feature's code, Feature Brief and impact
list (fix mode: `fixFindings`, files changed). On completion, set
`steps.sentinel.status` to `done`, write the progress file, and proceed
to Sentinel's own Checkpoint below.

**Checkpoint (Sentinel).** Present a short summary of what Sentinel
tested and the result (point at the test files, don't re-paste them),
note `steps.sentinel.checkpoint` as `pending`, write the progress file,
and **end your turn**. On the developer's next message: if they approve,
set that field to `approved` and proceed to Warden in the same reply; if
they ask for changes, route back to Sentinel (or to Artificer first, if
the requested change is actually an implementation fix) and leave the
Checkpoint unresolved.

**Warden — review.** Delegate to `warden`, only after Sentinel's
Checkpoint above is `approved`. This is the mandatory review step for
this feature — Warden's report, plus the developer's own Checkpoint
reviewing it, is the closest thing this feature gets to a gate before
the next `/quest-ship` run. On completion, set `steps.warden.status` to
`done`, write the progress file, and proceed to Warden's own Checkpoint
below.

**Checkpoint (Warden).** Present Warden's findings in full — even (and
especially) when it flagged something — note `steps.warden.checkpoint`
as `pending`, write the progress file, and **end your turn**. On the
developer's next message, apply exactly one of the three outcomes in
`references/warden-checkpoint.md` (approve a clean review; reset and
re-enter the fix cycle at Artificer; or record an explicit accept-as-is).

**Record completion.** Once Warden's Checkpoint clears (clean-and-
approved, or explicitly-accepted-as-is — never merely "Warden's review
came back"), set this feature's `.quest-progress.json` entry `status` to
`done`, and update its `docs/feature-backlog.md` entry to `status:
done`. Write the progress file. Merging into `main` never changes
production; it builds a staged deployment (ADR 0013).

## Ending the turn
See `references/feature-argument-and-turn-end.md`.

## Respecting gates that live inside the subagents
Same rule as `/quest-embark`: its gates are the per-agent Checkpoints
above, every fix-cycle pass included. It never routes around a
subagent's own `agent-recommended, human-confirmed` gate — if one fires,
let the turn end there and record state in `.quest-progress.json`.

## Before you finish (any step, any turn)
1. Write `.quest-progress.json` with the current state before ending
   your turn.
2. State plainly which feature this invocation covered, what step it's
   on, and — if you stopped mid-feature — exactly what's left.
3. Once a feature's status is `done`, say so and end with the "Next step"
   line (AI/Agents Guild): e.g. merge PR #N into `main` (production does
   not change), then `/quest-forge <next>` or `/quest-ship` to publish.
4. Apply the generalization test (`docs/spec.md` section 6) to any gap
   this skill didn't anticipate: five-unrelated-Quests test decides
   `guild-proposals/` (rules in its `README.md`) versus an inline note.
