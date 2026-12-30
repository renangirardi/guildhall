# AI/Agents Guild

> Applies to: all Quests
> Status: active

## Purpose
Every other Guild defines a standard for the Quest itself — code, tests,
infrastructure, data. This Guild is different: it defines how the agents
invoked across the Quest-phase skills (master spec, section 5; see
"Orchestration model — three Quest-phase skills" (annex
`orchestration.md`) for the three
skills themselves) are supposed to behave while consuming and applying
those standards — what each agent role can decide alone, when a proposed
action needs a human's explicit go-ahead, when a new pattern belongs in
`guild-proposals/`, and what to do when the Guild an agent needs isn't
finished yet. It formalizes practices that were already happening
informally across the other seven Guilds before this one existed.
Consulted by every agent, at every phase of that model — not just one.

## Rules

### Annexes
This core file holds the rules every agent needs on every task. Rules
needed only in specific situations live in `guilds/ai-agents/`; read an
annex when its trigger applies. A reference to a section of this Guild
by name (`guilds/ai-agents.md`, "<section>") resolves to the file below.

- **`orchestration.md`** — running or editing a skill, invoking or
  editing an agent. Sections: "Orchestration model — three Quest-phase
  skills", "Per-agent Checkpoints — a human approval after every step,
  in every skill" (with the "Next step" line), "Standard agent prompt
  structure", "Agent model choice".
- **`orchestrator-conduct.md`** — running any skill, before acting.
  Sections: "Asking for a decision", "Checkpoint format", "Commits,
  pushes and pull requests".
- **`quest-progress-schema.md`** — reading or writing
  `.quest-progress.json`. Section: "`.quest-progress.json` — schema
  for the three-phase model".
- **`output-locations.md`** — before writing output. Section: "Standard
  agent output locations".
- **`proposals-and-gaps.md`** — logging a candidate rule or a gap.
  Sections: "How the two logs are stored", "Logging a
  `guild-proposals/` entry", "Logging a `process-gaps/` entry".
- **`guild-maintenance.md`** — editing a Guild, agent, skill or the
  spec. Sections: "Size limits for agent-read markdown", "Editing an
  active Guild is `agent-recommended, human-confirmed`", "Cross-guild
  synchronization".
- **`changelog.md`** — this Guild's version history.

### Agent roles and decision authority
Each named agent from the Quest-phase skills (see "Orchestration model"
above) consults specific Guilds and has a bounded authority — decisions
within its Guilds' rules are its own to make; decisions that deviate from
those rules, or that reach outside its own skill invocation, are not.

- **Product** (Herald — `/quest-embark`'s Quest Brief, and every
  `/quest-forge <feature>`'s Feature Brief; Product/Ideation Guild) —
  decides how to structure and phrase whichever brief it is currently
  writing. Does not decide whether the Quest gets built at all — that's
  the human's call at ideation and confirmed again at `/quest-embark`'s
  Checkpoint — nor which feature gets forged next, since that's the
  developer's choice of what to invoke `/quest-forge` on, not Herald's
  call. This includes the `type` value already fixed in
  `.guildhall-lock.json` at `init`, ahead of `/quest-embark` — see the
  Product/Ideation Guild's "`type` as a default to confirm, not a
  decision made from scratch" for the full rule.
- **Architect** (Loremaster — `/quest-embark`; Architecture + Data Guild)
  — decides structural choices within those Guilds' defaults, including
  whether the Quest needs a database and, when Herald's intake flagged
  one, the mocking strategy for an external dependency (Architecture
  Guild, "External dependencies — mocking and the integration
  contract"). Does not decide to deviate from the Architecture Guild's
  default stack, or its default mocking strategy, without explicitly
  flagging the deviation for `/quest-embark`'s Checkpoint.
- **Builder** (Artificer — `/quest-embark`'s scaffold, and every
  `/quest-forge <feature>`'s implementation; Code Style + Ops/Infra +
  Security Guild) — decides implementation details within those Guilds'
  rules, following the lib-first-then-UI split (spec section 5) within
  whichever feature it's currently implementing. Does not decide to add a
  dependency without the one-sentence justification the Security Guild
  requires, and does not decide to restructure folders against the
  Architecture Guild.
- **QA** (Sentinel — `/quest-forge <feature>`; Testing/QA Guild) —
  decides which specific scenarios that feature's test suite covers.
  Does not decide to skip the error/edge-case requirement or ship below
  the coverage threshold.
- **Reviewer** (Warden — `/quest-forge <feature>`; Security + Code Style
  checklist, including the language check) — decides what to flag for
  that feature. Does not decide to wave through a blocking CI failure as
  part of approval.
- **Ops** (Quartermaster — `/quest-ship`; Ops/Infra + Monitoring Guild) —
  decides routine deploys that pass every blocking check. Does not
  decide, alone, to execute a rollback or any other high-impact
  production action — see the general rule below.
- **Docs** (Scribe — `/quest-ship`; Documentation Guild — still draft) —
  decides how to write up the incremental update for what changed since
  the last `/quest-ship` run, within whatever the Documentation Guild
  settles on once it's active.
> Enforcement: agent-reviewed — this is a judgment boundary, not a
> mechanical check; the Reviewer agent and the human Checkpoints are the
> backstop when an agent oversteps it.

### When to apply `agent-recommended, human-confirmed`
The tag already appears twice — the Ops/Infra Guild's rollback and the
Monitoring Guild's incident response — always in the same shape: an
agent detects something and proposes an action, but doesn't execute it
alone. Any agent must apply this same tag to a newly proposed action,
even one not yet written into any specific Guild, whenever **both** are
true:
1. The action has a direct effect outside the development/preview
   environment — production data, a live deployment, a real external
   service, money, or anything a real user currently depends on.
2. The action isn't fully undoable by a further automated step alone — a
   human would need to notice something went wrong before it could be
   corrected.
If both hold, the agent states the action and its reasoning, then stops
— it does not execute until a human confirms. If only one holds (e.g.
reversible but production-facing, or irreversible but confined to a
preview/dev environment), the action is `agent-reviewed` instead: the
confirmation gate is reserved for the intersection of impact and
irreversibility, not applied by default to anything that merely sounds
risky.
> Enforcement: agent-reviewed — the two conditions are meant to make the
> classification a checklist rather than a vibe, but applying them is
> still a judgment call.

### Encountering a Guild in `draft` status
When an agent needs a Guild that's still `status: draft` mid-task:
- It does not silently invent rules and proceed as though the Guild were
  finished.
- It does not block and escalate to a human on every draft encounter
  either — that would make an incomplete guildhall unusable while it's
  still being written, which is exactly the situation these Guilds were
  authored under.
- **Fallback**: make the most conservative decision derivable from
  adjacent, already-active Guilds (e.g. the Documentation Guild is draft
  → follow the Code Style Guild's language policy and whatever
  conventions comparable finished Guilds already use), label that
  decision explicitly as "no Guild coverage — used judgment" in the
  agent's own output, and treat it as a `guild-proposals/` candidate
  under the rule above — a gap surfaced by hitting a draft Guild is
  exactly the kind of thing worth capturing.
- **Escalate instead of proceeding** only when the missing Guild's rule
  would gate an action that is itself production-facing and irreversible
  — the same test used for `agent-recommended, human-confirmed` above.
  Anything lower-stakes proceeds with a documented judgment call instead
  of blocking the whole Quest on a Guild that isn't ready.
> Enforcement: agent-reviewed.

## Out of scope

**Real gap, not a conscious decision:**
- **Cost or token budget management** per agent — "Size limits for
  agent-read markdown" (annex `guild-maintenance.md`) caps what an agent reads, and
  "Agent model choice" (annex `orchestration.md`) sets what each token
  costs, but there is still no budget for what an agent spends on a task.
- **Arbitration when two agents' outputs conflict** (e.g. the Architect's
  design and the Data Guild's default disagree in a specific case) — no
  resolution rule is defined, and nothing states this was deliberate.

Worth a `guild-proposals/` entry once a real Quest actually surfaces
one of these, rather than guessed at now with nothing to validate
against.

**Conscious minimum-scope decisions:**
- **Literal system prompts / persona text** per named agent — the roles
  and their authority boundaries are defined here; the prompt templates
  themselves are Quest-tooling, not Guild content.

This last one is a candidate for a future revision of this Guild once
real Quests surface a concrete need, not something to re-propose from
scratch via `guild-proposals/`.

## Enforcement maturity
"Cross-guild synchronization" was the obvious first candidate here — it
was formalized only after the same pattern repeated three times in one
sitting (Data Guild closing gaps in Ops/Infra and Monitoring), which was
itself the signal that it's mechanical enough to script — so it was
implemented directly as `automated (custom)` (annex
`guild-maintenance.md`) rather than left as a
future candidate. Of the rules still `agent-reviewed`, "Agent roles and
decision authority" is the next most likely partial candidate: whether a
specific action falls inside or outside an agent's bounded authority is
a judgment call, but *whether an agent's output cites the Guild it was
supposed to consult at all* is a mechanical presence check that could be
scripted before the deeper judgment ever automates. The
`agent-recommended, human-confirmed` classification rule, by contrast, is
not a maturity candidate at all — like the rollback confirmation gate it
generalizes from, it stays a human checkpoint by design, independent of
how good the classification tooling gets.

## Proposal log
See the master spec, section 6.

## Changelog
See `guilds/ai-agents/changelog.md`.
