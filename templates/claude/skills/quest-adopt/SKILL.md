---
name: quest-adopt
description: >-
  Brings an existing project to the current Guildhall state. Adoption:
  code that was started without Guildhall, or under a retired flow.
  Upgrade: a Quest whose foundation is `done`, after `guildhall update`.
  Documents what exists, adds tooling and a violation baseline, reviews
  conformance, with a human Checkpoint after every agent. Never
  scaffolds over code. Not for a new idea with no code (`/quest-embark`)
  or for building a feature (`/quest-forge`).
argument-hint: "[nothing, or what to know about the project]"
---

# Quest Adopt — bring an existing project to the current state

## Naming note
The command comes from this directory's name, not from `name:`. Keep it.

## Purpose and scope
Ends with a `done` foundation (adoption) or a `done` entry in `upgrades`
(upgrade), after which `/quest-forge` and `/quest-ship` work as in any
Quest. It builds no feature, deploys nothing, and does not change what
the application does.

| Step | Adoption | Upgrade |
|---|---|---|
| 1. Herald | Brief and backlog from the code | skipped |
| 2. Loremaster | architecture, codemap, deviations | codemap, deviations |
| 3. Artificer | tooling, CI, hooks, baseline | same |
| 4. Warden | conformance review | same |

Each agent's work is in its template, in **Adopt mode** — name that mode
and which of the two cases it is in every delegation. This skill only
hands off, records, and stops at each Checkpoint.

## Talking to the developer
Read `guilds/ai-agents/orchestrator-conduct.md` in full before acting, on
every invocation: decisions are asked as options (question tool, else a
numbered list), every Checkpoint has the same format, and commits, pushes
and pull requests need the developer's yes.

## Before anything else
Read `references/state-and-decisions.md` in full, on every invocation: how
the mode is chosen, what is written to `.quest-progress.json`, how to
resume, and how deviations are decided. Then check, and stop at the first
that fails:
1. `.guildhall-lock.json` exists. If not: the developer runs
   `guildhall init . --type=<type> --stack=<stack>` (`custom` when no
   profile in guildhall fits the project), then commits.
2. `.claude/agents/{herald,loremaster,artificer,warden}.md` exist, and
   `docs/codemap.md` does. If not: the developer runs
   `guildhall update .`, then commits.
3. On a first run (not a resume), `git status --short` is empty and the
   project is in git: every change made here must be visible as a diff.
4. Upgrade only: no `features` entry is unfinished, and no deploy is
   waiting. Finish or explicitly drop it first.

If the project has no source code yet, this is the wrong skill: point to
`/quest-embark`.

## How a Checkpoint pauses
Same as everywhere (AI/Agents Guild, "Per-agent Checkpoints"): present the
report, set that step's `checkpoint` to `pending`, write the progress
file, and **end your turn**. On the developer's next message: if they
approve, set it to `approved` and go on in the same reply; if they ask
for changes, route back and leave it unresolved. Never infer approval
from silence. On approval, a `Proposed` ADR of that step becomes
`Accepted` (Documentation Guild, "ADR format").

Commits follow the conduct annex. Artificer's step has two: the
tooling, then the violation baseline alone (the first fails lint by
itself, so they are pushed together). After a step's last commit, run
`guildhall check` again with a clean tree: it reads the working tree,
not the commit.

## Step-by-step orchestration

**Suite before any change.** Run the project's full test suite, type
check and build as they are, and keep the results: later steps are
compared with them, and write them to `docs/conformance.md`, "Before".
A project with no tests is a finding, not an error.
A command that does not exist is reported as such, never as passing.

**1. Herald (adoption only).** Delegate to `herald` in Adopt mode. It
reads the code, the README and any existing docs, and returns the six
intake points: what it inferred, to correct, and what it asks. Relay them
and **end your turn**. With the answers, delegate again: it writes `docs/quest-brief.md` and
`docs/feature-backlog.md`, where existing behavior is `done`.
**Checkpoint (Herald)**: summarize both; list what was inferred from code
rather than stated by the developer.

**2. Loremaster.** Delegate to `loremaster` in Adopt mode. It writes
`docs/codemap.md` from the real code, `docs/architecture.md` as it is
(adoption; in an upgrade only what is stale), and the Architecture and
Data rows of `docs/conformance.md`; with stack `custom`, also any missing
file of `guilds/stack/`. In an upgrade, first write to
`.git/quest-adopt/` (never committed) the Guild diff of the update commit
(`git diff <commit>^ <commit> -- guilds/`) and `docs/architecture.md` as
of HEAD, and give both paths in the delegation: Loremaster has no shell.
**Checkpoint (Loremaster)**: the codemap's modules, the stack profile if
it wrote one, and every deviation,
one decision each ("Deciding a deviation" in the reference file).

**3. Artificer.** Delegate to `artificer` in Adopt mode, with the decisions
so far. It adds missing tooling, CI, hooks and config, merging into
existing files, creates the violation baseline, and adds its rows to
`docs/conformance.md`. Then run the suite, type check and build again.
**Checkpoint (Artificer)**: existing config files changed and how; new
dependencies and their justification; baseline counts per rule; suite
before and after; its deviations, one decision each. A test that passed
before and fails now blocks, with no exception.
Two things are never done without an explicit yes here, each in a commit
of its own: formatting the whole project with Prettier, and turning on a
stricter type-checking option.

**4. Warden.** Delegate to `warden` in Adopt mode: it reviews the project,
not a diff, and reports rows for `docs/conformance.md`; you write them.
**Checkpoint (Warden)**: findings in full, one decision each. If any is
"fix now", send it to `artificer`, then back to `warden`, with a
Checkpoint after each, as in `/quest-forge`'s fix cycle.

**Closing.** When every step is `done` and `approved`, and every row of
`docs/conformance.md` has a decision: add the "backlog" rows to
`docs/feature-backlog.md` as `planned`, list the open "tooling" rows,
set the foundation or the upgrade
entry to `done` with `completedAt`, and end with the "Next step" line
(AI/Agents Guild): the remote settings to change, if any, then
`/quest-forge`.

## Respecting gates that live inside the subagents
Do not add, weaken or route around a subagent's own
`agent-recommended, human-confirmed` gate. If one stops, record the state
and end your turn. Nothing here deploys, rewrites history, or changes
remote settings (branch protection, the host, secrets): list those
for the developer.

## Before you finish (any step, any turn)
1. Write `.quest-progress.json`.
2. State the mode, the step, and what you are waiting for.
3. Apply the generalization test (`guilds/ai-agents/proposals-and-gaps.md`)
   to any gap this skill did not anticipate.
