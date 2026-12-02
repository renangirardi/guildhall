---
name: quest-embark
description: >-
  Run once per Quest. Turns a loose idea into the Quest's foundation:
  Herald (Vision Mode) writes the Quest Brief and feature backlog,
  Loremaster the architecture, Artificer the scaffold, each followed by
  a human Checkpoint (AI/Agents Guild, "Orchestration model" and
  "Per-agent Checkpoints"). Resumes from `.quest-progress.json` if the
  foundation isn't `done`. Not for building a feature (`/quest-forge`)
  or deploying (`/quest-ship`); don't re-run a `done` foundation unless
  the developer explicitly asks to revisit it.
argument-hint: "[one-paragraph idea for a new Quest, or nothing to resume]"
---

# Quest Embark — Quest foundation orchestrator

## Naming note
Maintainers only — see `references/naming-note.md`.

## Purpose and scope
This skill orchestrates the first of three Quest-phase skills the
AI/Agents Guild defines ("Orchestration model — three Quest-phase
skills"): `/quest-embark` (this one, once per Quest), `/quest-forge
<feature>` (repeatable, once per feature), and `/quest-ship` (repeatable,
on demand). This skill's job ends the moment the Quest has a
Checkpoint-approved Quest Brief, a Checkpoint-approved architecture, a
feature backlog, and a Checkpoint-approved scaffold — it does not detail
any feature (that's `/quest-forge`) and it does not deploy (that's
`/quest-ship`).

Sequence:
```
Ideation (developer) → Herald, Vision Mode → Checkpoint →
Loremaster → Checkpoint → Artificer, scaffold only → Checkpoint
```

Every one of those three Checkpoints is a full stop, per the AI/Agents
Guild's "Per-agent Checkpoints": this skill never hands off from one
agent to the next, and never marks `foundation.status` as `done`, without
the developer explicitly approving the step that just finished. There is
no shortcut where two agents run back to back inside one turn.

It does not implement any step's actual work — every step's substance
lives in that step's own subagent template (`.claude/agents/<agent>.md`,
installed from this repository's `templates/claude/agents/`). This
skill's only job is: know what comes next, hand off to the right agent
with the right context, record what happened, and stop cleanly at every
Checkpoint it owns — three of them now, not one.

**Known gap (being fixed)**: the subagent templates in
`.claude/agents/` still describe the retired step-numbered flow. When
delegating, brief each subagent explicitly in this skill's terms (named
below). Tracked in guildhall: ADR 0008 and `guild-proposals-archive.md`.

## How a Checkpoint actually "pauses" — read this before anything else
Read `references/checkpoints-and-progress.md` in full before acting, on
every invocation: it defines how a Checkpoint pauses (it ends your
turn), the `.quest-progress.json` fields this skill writes, and how to
resume.

## Prerequisites
This skill assumes these already exist inside the Quest's own
repository, copied there from this guildhall checkout:
1. The Herald, Loremaster, and Artificer subagent templates, at
   `.claude/agents/herald.md`, `loremaster.md`, and `artificer.md`.
2. This file, at `.claude/skills/quest-embark/SKILL.md`.

If either is missing where expected, say so plainly and ask the
developer where these files actually live for this Quest, rather than
guessing a path or silently skipping a step.

## The progress file — `.quest-progress.json`
See `references/checkpoints-and-progress.md`.

## Resuming — what to do on every invocation, before anything else
See `references/checkpoints-and-progress.md`.

## Step-by-step orchestration

**Ideation.** If the developer hasn't given you an idea yet (a loose,
2-3-sentence description of what they want to build), ask for it before
doing anything else — this is not an agent invocation, just the
developer's own message.

**Herald — Vision Mode.** Delegate to the `herald` subagent. Brief it
explicitly, in your delegation, that it is running in **Vision Mode**
(Product/Ideation Guild, "Herald's two modes: Vision Mode and Feature
Brief Mode") — its own template text still describes a single-mode,
step-numbered Herald and hasn't been updated for this distinction yet
(see "Known gap" above). Also brief it explicitly, every time, that
before drafting anything it must run the Product/Ideation Guild's
"Vision Mode intake — a fixed round of questions before drafting": ask
the developer all six points (problem/audience, type, v1 boundaries,
definition of done, known constraints, explicit non-goals) as a single
short numbered list, then end your turn and wait for the developer's
answers before Herald writes a single line of `docs/quest-brief.md` or
`docs/feature-backlog.md` — herald.md's own text still says "never a
full intake form," which described the old ambiguity-only default this
Guild rule now supersedes for Vision Mode specifically; this delegation
brief is what overrides that stale line until the template itself is
rewritten (same known gap as above). Once the developer answers, resume
in the same reply. In Vision Mode Herald produces *two* files in the
same invocation, per that Guild's rules:
- `docs/quest-brief.md` — deliberately incomplete: overall vision,
  `type`, general app-level acceptance criteria, no feature-by-feature
  detail ("Quest Brief format — Vision Mode's output").
- `docs/feature-backlog.md` — a loose list of candidate features, one
  to two sentences each, each tagged `planned` / `in-progress` / `done`
  ("Feature backlog format — Vision Mode's second output").

On completion, capture `questType` from the resulting Quest Brief, set
`foundation.steps.herald.status` to `done`, write the progress file, and
proceed to Herald's own Checkpoint below — do not proceed to Loremaster
in the same reply.

**Checkpoint (Herald).** Present a short summary of `docs/quest-brief.md`
and `docs/feature-backlog.md` (not a re-paste of either in full — point
at the files), flag anything Herald logged under "Open questions /
assumptions" (including a `type` conflict against `.guildhall-lock.json`,
per the Product/Ideation Guild), note `foundation.steps.herald.checkpoint`
as `pending`, write the progress file, and **end your turn**. On the
developer's next message: if they approve, set that field to `approved`
and proceed to Loremaster in the same reply; if they ask for changes,
route back to Herald (which may mean re-running its intake round, if the
requested change traces back to one of the six points) and leave the
Checkpoint unresolved.

**Loremaster.** Delegate to the `loremaster` subagent, only after
Herald's Checkpoint above is `approved`. It reads `docs/quest-brief.md`
itself — you don't need to restate it. Explicitly point it at the
Architecture Guild's "Extensibility over premature optimization at
`/quest-embark`" rule when delegating: architecture is being decided
now, before any feature has a Feature Brief — only
`docs/feature-backlog.md`'s loose entries exist — so decisions must
favor extensibility over optimizing for whichever feature happens to be
best understood right now, and Loremaster must flag in
`docs/architecture.md` itself any decision that might need revisiting
once a specific backlog entry is later detailed. On completion, set
`foundation.steps.loremaster.status` to `done`, write the progress file,
and proceed to Loremaster's own Checkpoint below — do not proceed to
Artificer in the same reply.

**Checkpoint (Loremaster).** Present a short summary of
`docs/architecture.md` (point at the file, don't re-paste it), flag any
deviation from the Architecture/Data Guild defaults Loremaster called
out (including any extensibility risk it flagged for later revisiting),
note `foundation.steps.loremaster.checkpoint` as `pending`, write the
progress file, and **end your turn**. On the developer's next message: if
they approve, set that field to `approved` and proceed to Artificer in
the same reply; if they ask for changes, route back to Loremaster (or to
Herald first, if the requested change actually traces back to the Brief)
and leave the Checkpoint unresolved.

**Artificer — scaffold only.** Delegate to `artificer`, only after
Loremaster's Checkpoint above is `approved`, pointed at the now-approved
Brief and architecture, and tell it explicitly that this invocation is
scaffold-only — no feature implementation happens here, since no
Feature Brief exists yet for anything in the backlog (Feature Briefs are
Feature Brief Mode's job, run later by `/quest-forge <feature>`). On
completion, set `foundation.steps.artificer.status` to `done`, write the
progress file, and proceed to Artificer's own Checkpoint below.

**Checkpoint (Artificer).** Present a short summary of what Artificer
scaffolded (structure, configs, CI/CD base — point at the actual files
changed, don't re-paste them), note
`foundation.steps.artificer.checkpoint` as `pending`, write the progress
file, and **end your turn**. On the developer's next message: if they
approve, set that field to `approved`, set `foundation.status` to `done`
and `foundation.completedAt` to now, in the same reply; if they ask for
changes, route back to Artificer and leave the Checkpoint unresolved —
`foundation.status` stays `in-progress` until this Checkpoint clears,
even though Artificer itself already finished running.

## Respecting gates that live inside the subagents
This skill's own gates are the three per-agent Checkpoints above — it
does not add, strengthen, weaken, or route around any subagent's own
`agent-recommended, human-confirmed` gate on top of them. If a subagent
stops mid-task to propose an action and wait for confirmation, let its
turn end the same way it would if you'd invoked it directly, record the
current state in `.quest-progress.json`, and end your own turn too.

## Before you finish (any step, any turn)
1. Write `.quest-progress.json` with the current state before ending
   your turn — not just after a full step, but any time you're about to
   stop for a Checkpoint or because a subagent gate fired.
2. State plainly which agent's step you're on, what just happened, and —
   if you stopped — exactly what you're waiting for (a Checkpoint
   approval, an intake answer, or a subagent's own confirmation gate).
3. Once `foundation.status` is `done` — meaning all three Checkpoints
   (Herald, Loremaster, Artificer) are `approved`, not merely that all
   three agents ran — say so plainly and point the developer at
   `/quest-forge <feature>` to start detailing and building the first
   feature.
4. If you hit a gap this skill didn't anticipate, apply the
   generalization test from `docs/spec.md` section 6: if it would recur
   for five unrelated Quests, log it in this Quest's
   `guild-proposals.md`; if it's specific to this Quest, note it inline
   and move on.
