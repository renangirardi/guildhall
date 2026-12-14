# AI/Agents Guild — Orchestration

> Annex of `guilds/ai-agents.md` (see its "Annexes" index). Read when:
> running or editing a Quest-phase skill, or invoking an agent from one.
> A section cited as "above" or "below" may live in `guilds/ai-agents.md` or
> another annex; its "Annexes" index says where.

## Orchestration model — three Quest-phase skills
The development flow this Guild's other rules assume (Purpose, above) is
no longer one linear twelve-step sequence run by a single skill. It's
three independently invocable skills, each covering a self-contained
phase, each living in its own directory under
`templates/claude/skills/` — `/quest-embark`, `/quest-forge`,
`/quest-ship`. As with the skill this model replaces, a skill's
slash-command name comes from its *directory* name
(`templates/claude/skills/<dir>/SKILL.md` → `/<dir>`), never from the
file's own `name:` frontmatter field — the same rule the retired
`/quest-flow` skill's own "Naming note" already documented.

- **`/quest-embark`** — once per Quest. Herald writes a Quest Brief that
  is *deliberately* incomplete (it states the app's vision, not every
  feature in detail) plus a loose backlog of candidate features at
  `docs/feature-backlog.md` (each entry tagged `planned` / `in-progress`
  / `done`); Loremaster designs the architecture; Artificer scaffolds the
  repository (structure, CI/CD, base config). A human Checkpoint follows
  every one of those three agents, not just Loremaster's — see "Per-agent
  Checkpoints" below. Ends with a Quest ready to receive features, not a
  Quest with every feature already planned in detail.
- **`/quest-forge <feature>`** — repeatable, once per feature, as many
  times as the backlog needs. Herald writes a Feature Brief for *only*
  that feature at `docs/features/<slug>.md` — a file that does not exist
  before this invocation; Artificer implements it; Sentinel tests it;
  Warden reviews it. Ends the turn presenting the result. This
  introduces no new pause *mechanism* — it reuses the principle the
  retired `/quest-flow` skill already established: the skill ends its
  turn, and resuming is the developer sending the next message, not any
  kind of callback, poll, or background process — but it now applies that
  mechanism after every one of those four agents, not just at the very
  end (see "Per-agent Checkpoints" below).
- **`/quest-ship`** — repeatable, on demand. Does not wait for the whole
  backlog to reach `done`; it publishes whatever is ready as of that
  invocation. Each run: a Checkpoint reviews everything built since the
  last deploy and decides the deploy's scope *before* any agent acts,
  Quartermaster deploys and monitors, and Scribe writes an *incremental*
  documentation update — never a single "final documentation" pass, since
  further `/quest-ship` runs may still follow. Quartermaster and Scribe
  each get their own Checkpoint too, once their work is done (below) —
  distinct from the pre-deploy one, which reviews scope before either of
  them has run.

- **`/quest-adopt`** — not a fourth phase: another way into the first. It
  brings code that predates AetherForge (adoption) or a `done` Quest after
  `guildhall update` (upgrade) to the current Guilds: Herald (adoption
  only), Loremaster, Artificer, Warden, each with its Checkpoint. It never
  scaffolds over or rewrites source (ADR 0009). "Three skills" rules below
  apply to it too.

**The human Checkpoint now happens after every agent's own step, in every
one of the three skills** — not at two fixed points the way the retired
step-9-and-only-step-9 model worked, and not at the two *kinds* of point
this Guild described in an earlier revision (end of `/quest-embark`,
every `/quest-ship` run). That description undercounted: every agent
invocation across all three skills gets its own Checkpoint now. See "Per-
agent Checkpoints" immediately below for the rule itself; this paragraph
only exists so a reader who remembers the old two-point description knows
it's superseded, not to restate the rule twice.

## Per-agent Checkpoints — a human approval after every step, in every skill
Before this rule, an agent finishing its work and handing off to the next
one happened automatically inside a skill invocation — only
`/quest-embark`'s combined Brief+architecture review and `/quest-ship`'s
pre-deploy scope review paused for a human at all; `/quest-forge` never
did. In practice this meant several agents' reports could go by inside a
single long turn, with the next agent already acting on the previous
one's output before a human had a real chance to read it — a report
"getting lost" in a large conversation instead of getting reviewed.
Evidence: developer feedback, 2026-08-30.

**The rule**: whenever *any* named agent (Herald, Loremaster, Artificer,
Sentinel, Warden, Quartermaster, Scribe) finishes its work and produces
its report or output, in *any* of the three Quest-phase skills, the
orchestrating skill presents that report and **ends its turn** — the
same no-pause-primitive mechanism every Checkpoint in this project has
always used (a plain instruction to stop and wait, nothing else). It does
not hand off to whatever agent would run next, and it does not advance
that phase's/feature's/deploy's `status` past what that agent just
completed, until the developer's next message approves it. This applies
with no exceptions:
- **Every handoff between agents**, in every skill — Herald → Loremaster,
  Loremaster → Artificer, Herald → Artificer → Sentinel → Warden, and
  Quartermaster → Scribe all now pause where they previously ran straight
  through.
- **The fix-retry cycle inside `/quest-forge`**: when Warden flags
  something, the resulting Artificer (fix) → Sentinel (re-test) → Warden
  (re-review) cycle gets a Checkpoint after each of those steps too, the
  same as the first pass — not a special unattended loop. A feature can
  legitimately pass through several Checkpoints before Warden's review
  comes back clean.
- **The last agent in a skill**: Artificer's scaffold (`/quest-embark`),
  Warden's review (`/quest-forge`), and Scribe's update (`/quest-ship`)
  each still get an explicit Checkpoint of their own. A phase's, feature's,
  or deploy's `status` only becomes `done` once that last Checkpoint is
  actually approved — not the moment the agent finishes running, even
  though the skill's turn was already going to end there regardless.

**Two different reasons a turn ends, not to be confused**: this rule
governs *post*-work Checkpoints — reviewing what an agent just finished,
before anything proceeds from it. It is a different thing from a *pre*-
work pause like Herald's Vision Mode intake round (Product/Ideation
Guild, "Vision Mode intake") or `/quest-ship`'s pre-deploy scope
Checkpoint (which reviews *what to include* before Quartermaster has done
anything yet) — those ask for input or a decision before an agent acts.
Both kinds get called "Checkpoint" and both use the identical end-the-
turn mechanism, but they sit at different points in an agent's work for
different reasons; a pre-work Checkpoint is not a substitute for the
post-work one that agent's own completed output still needs.
`/quest-embark`'s old combined "Brief + architecture" Checkpoint is
retired by this rule, not layered under it — it's replaced by two
separate post-work Checkpoints, one after Herald and one after
Loremaster, both narrower and both still reviewed before Artificer starts
either way. `/quest-ship`'s pre-deploy scope Checkpoint is unchanged and
keeps its place before Quartermaster; this rule only adds the two
Checkpoints after Quartermaster and after Scribe that didn't exist
before.

**What counts as approval**: a plain go-ahead from the developer, or an
explicit request for changes that routes back to the agent that needs to
redo something (which may be the one that just finished, or an earlier
one, if the issue traces upstream). Never inferred from silence or from
the developer moving on to a different topic — the same standing rule
every Checkpoint in this project already carries. An approval also
flips any `Proposed` ADR that agent wrote to `Accepted` (Documentation
Guild, "ADR format").

**Each step's own state, not a retry history**: a step's `status`/
`checkpoint` pair (schema below) reflects that agent's most recent pass
for this phase/feature/deploy — a fix-retry cycle overwrites the previous
pass's recorded state rather than accumulating one entry per attempt.
This project's other progress-tracking fields already stay this lean
(no per-attempt history anywhere else in `.quest-progress.json`); a full
retry history is a `guild-proposals.md` candidate only if a real Quest
turns out to need one, not assumed necessary now.
> Enforcement: agent-reviewed — a script can check that every
> `steps.<agent>.checkpoint` in `.quest-progress.json` reached `approved`
> before that entry's `status` (or the phase/feature/deploy's own
> `status`) advanced past it, the same mechanical shape the retired
> two-point Checkpoint rule already had. Recognizing that a fix-retry
> cycle re-enters this same rule at each loop, not only on a feature's
> first pass through Artificer/Sentinel/Warden, is a judgment call.

## Standard agent prompt structure
Based on the pattern used to author every Guild in this repository so
far, a prompt directing any agent in this project — not only the
Guild-authoring one — should include:
1. **Role and context** — which agent it's acting as, and which
   repo/Quest it's operating in.
2. **Required reading** — an explicit list of Guild files (and spec.md
   sections) to read before acting, not a vague "check the Guilds."
   Where a mode needs only part of a Guild, the list names its sections
   (headings under "Rules", or their opening words ending in "…"); the
   agent reads those plus the "Annexes" index, found by heading line
   (`grep -n '^#'`, then a ranged read), and skips Purpose, "Out of
   scope" and "Enforcement maturity". A file listed with no sections is
   read whole. Evidence: ADR 0010.
3. **Prior state** — what already exists and is already settled (past
   decisions, files already written), so the agent doesn't re-derive or
   contradict them.
4. **The concrete task** — what to produce or change, and the exact
   output format expected.
5. **An explicit request for gaps** — asking the agent to report, at the
   end, any decision it made that wasn't covered by an existing Guild or
   the spec. This is the practice this Guild's own authoring has
   followed at every step, and it's what feeds
   "Logging a `guild-proposals.md` entry" (`proposals-and-gaps.md`).
> Enforcement: agent-reviewed — a human, or the agent dispatching another
> agent, checks a prompt roughly follows this shape before sending it;
> not something CI can check, since prompts aren't committed artifacts
> the way code is.

## Agent model choice
Every agent file declares `model:` in its frontmatter, so the model an
agent runs on follows its role, not whichever model the main session
happens to use. Judgment roles whose mistakes are costly to undo (product
brief, architecture, review) take the most capable model; roles with the
most volume and a fully specified task (building, testing, deploying,
documenting) take a cheaper one. The values live in each agent file; the
reasoning, in ADR 0011. A role moves up a model when its output fails
Warden review or a Checkpoint repeatedly for lack of judgment rather than
missing input; it moves down only with evidence of no loss in quality.

A Quest changes the model of a guildhall agent in
`.claude/quest-manifest.json`, `"modelOverrides": { "<agent id>": "<model>" }`,
then runs `guildhall update`, never by editing the agent file, which
`update` overwrites. `update` keeps the overrides and reapplies them;
removing one restores the template's model on the next `update`.
A change that should hold for every Quest is a `guild-proposals.md` entry.
> Enforcement: automated (custom) — `guildhall check` fails when a file
> in `.claude/agents/` (or `templates/claude/agents/` in guildhall) has
> no `model:` in its frontmatter; `update` rejects an override naming an
> agent the Quest lacks. Which model fits a role stays a judgment call.
> Evidence: ADR 0011.
