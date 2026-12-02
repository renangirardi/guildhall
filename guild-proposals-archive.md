# Guild proposals archive — guildhall

Accepted, rejected and resolved entries of `guild-proposals.md`, moved
here to keep the active file within its size limit. Agents do not read
this file by default. The four entries accepted on 2026-12-01 are being
implemented as one change; ADR 0008 tracks it.

---

## Proposal: Extend `guildhall init`/`update` to also copy the agent-orchestration templates, not just Guild files

**Affected Guild**: AI/Agents Guild — "Out of scope," multi-agent
orchestration mechanics (deferred to `docs/spec.md` section 11); and the
guildhall CLI's `init`/`update` commands (`bin/cli.js`).

**Context**: While authoring `templates/claude/skills/quest-flow/
SKILL.md` (Phase 2 of the agent-orchestration work), the skill needs
three things to already exist inside a Quest's own repository: the seven
subagent templates at `.claude/agents/*.md`, the skill itself at
`.claude/skills/quest-flow/SKILL.md`, and the agent applicability
manifest at `.claude/quest-manifest.json` (a copy of this repository's
`templates/manifest.json`, which the skill reads at runtime to decide
whether Quartermaster applies to a given Quest's type). Checked
`bin/cli.js` directly: `cmdInit`/`selectGuilds` only copy `guilds/*.md`
per `guilds/manifest.json` — there is no equivalent step for anything
under `templates/`. Getting the three prerequisites above into a Quest
today is a manual, undocumented step; nothing in the CLI, the AI/Agents
Guild, or `docs/spec.md` currently says where they should land or how
they get there.

**Proposed rule**: Extend `cmdInit` (and `cmdUpdate`) to also copy
`templates/claude/agents/*.md` to `<quest>/.claude/agents/`,
`templates/claude/skills/*` to `<quest>/.claude/skills/`, and
`templates/manifest.json` to `<quest>/.claude/quest-manifest.json`
(filename open to revision), the same way Guild files are copied today.
Unlike Guild selection, this likely doesn't need per-Quest-type gating —
each agent/skill already knows its own applicability internally (see
`templates/manifest.json`'s `appliesTo`/`conditionalByType` fields and
each agent template's own applicability checks) — but that's a detail to
settle when this is actually implemented, not decided here.

**Evidence**: guildhall, `templates/claude/skills/quest-flow/` authoring
session (2026-08-24) — see `SKILL.md`, "Prerequisites — and a gap this
exposed," which documents this limitation inline.

**Generalization test**: Applies identically regardless of which Quest
is being initialized — any Quest that wants to use the agent-
orchestration flow hits this same missing-wiring gap, since it's a
property of the CLI, not of a specific Quest's content.

**Status**: Resolved (2026-08-24). This is squarely the "level of
orchestration automation" question `docs/spec.md` section 11 already
lists as undecided (scripts vs. per-agent slash commands vs. a full
orchestrator) and that `guilds/ai-agents.md` explicitly keeps out of its
own scope. Wiring the CLI copy step is a small, low-risk slice of that
larger open decision and could reasonably be built without resolving the
whole question — revisit once section 11 settles, or sooner if a real
Quest tries to use `quest-flow` and hits the gap directly.

**Resolution (2026-08-24)**: Promoted and implemented in `bin/cli.js`
(guildhall orchestration Phase 3). `cmdInit` now copies
`templates/claude/agents/*.md` to `<quest>/.claude/agents/`,
`templates/claude/skills/*` to `<quest>/.claude/skills/` (recursively,
unconditionally — the orchestrator skill applies to every Quest type),
and `templates/manifest.json` to `<quest>/.claude/quest-manifest.json`
in full (unfiltered, so the quest-flow skill can read any agent's
`appliesTo` at runtime). `cmdUpdate` mirrors the existing guild
version-diff logic, but against a separate `agentTemplatesVersion` field
in `.guildhall-lock.json` — kept independent from `guildhallVersion`
since the two manifests (`guilds/manifest.json`,
`templates/manifest.json`) version on their own schedules and shouldn't
force each other's refresh. One point where implementation diverged from
this proposal's own speculation: agent *files* (not the manifest) **are**
gated by `appliesTo`, the same way guilds are — `quartermaster.md` is
simply not copied into a `cli`/`script` Quest, rather than relying only
on Quartermaster's own internal applicability check. This mirrors how
the project already treats guilds that don't apply (e.g. `ops-infra.md`
for `cli`/`script`) and gives the manifest-level narrowing
`templates/manifest.json` already documents for Quartermaster a real
tooling backstop, not just an instruction. `.guildhall-lock.json` also
moved from `<quest>/guilds/.guildhall-lock.json` to `<quest>/
.guildhall-lock.json` (Quest root), since it now tracks more than guild
content and nesting it under `guilds/` would misstate its scope — no
migration path was written, since no real Quest predates this change.
Verified with a real `guildhall init` run against scratch directories
for both a `web-app` type (all 7 agents installed, including
Quartermaster) and a `cli` type (6 agents, Quartermaster correctly
omitted), plus an `update` run confirming independent version tracking.

---

## Proposal: Rewrite the seven agent templates for the three-phase model

**Affected Guild**: AI/Agents Guild (agent authoring); all seven
`templates/claude/agents/*.md`.

**Context**: The 2026-08-25/26 restructuring replaced `/quest-flow` with
`/quest-embark`, `/quest-forge` and `/quest-ship`, but the agent
templates still describe the retired 12-step flow: `quartermaster.md`
and `scribe.md` refer to "step 10/11/12", and Herald doesn't know it has
a Vision Mode and a Feature Brief Mode. `herald.md` line 79 still says
"never a full intake form", the opposite of the fixed Vision Mode intake
round the Product/Ideation Guild has required since 2026-08-30. Each
skill works around this by re-briefing the agent at delegation time.
`quest-forge` and `quest-ship` claim this gap is "logged in guildhall's
own `guild-proposals.md`", but no entry existed until this one.

**Proposed rule**: Each agent template describes its role in the
three-phase model directly (which skill invokes it, in which mode, and
what Checkpoint follows it), so delegation briefings only carry the
Quest-specific details. Remove the step-numbered references and the
workaround notes in the three `SKILL.md` files once the templates match.

**Evidence**: `docs/spec.md` section 11 ("Atualizar os sete templates de
subagente"); `templates/claude/agents/herald.md:79`; the "acknowledged
gap" notes in all three `SKILL.md` files.

**Generalization test**: Every Quest uses these templates, so every Quest
pays for the mismatch: an agent whose own instructions contradict the
Guild relies on the delegation briefing to win that conflict.

**Status**: Accepted (2026-12-01), implementation pending. Ships in the
same change cycle as the three proposals below, since all four rewrite
the same agent templates.

---

## Proposal: Hard size limits for every markdown file agents read

**Affected Guild**: AI/Agents Guild (authoring rules); the guildhall CLI
(`bin/cli.js`); `docs/spec.md`; the growing per-Quest files.

**Context**: An agent's working context is filled by the skill, its own
template and several Guilds before it writes any code, and these files
only grow. Measured 2026-12-01: `docs/spec.md` 1143 lines (70 KB),
`guilds/ai-agents.md` 680, `guilds/product-ideation.md` 595,
`guilds/architecture.md` 388, `quest-embark/SKILL.md` 315. Much of that
is history rather than current rules: `docs/spec.md` section 9 is a
decision log that overlaps `CHANGELOG.md`, and Guild rules carry the
story of how they were adopted.

**Proposed rule**:
- A line limit per file type, plus a 100-character line-width limit so
  the line limit can't be dodged with long lines. Proposed limits:
  spec 400; Guild core file 250; each Guild annex 200; agent template
  120; `SKILL.md` 200; ADR 80; active `CHANGELOG.md` 300; a Quest's
  active `guild-proposals.md`, `process-gaps.md` and
  `integration-contract.md` 200 each; `feature-backlog.md` and
  `docs/codemap.md` 150 each.
- Enforced, not advisory: a `guildhall check` command fails when any
  file exceeds its limit (`automated (custom)`, spec section 10), both
  in this repository and inside an installed Quest.
- `docs/spec.md` holds only the current state. Decision history moves
  to short ADRs in `docs/adr/` (the path the Documentation Guild already
  sets for Quests), and adoption history leaves the
  Guild text for the ADRs or `CHANGELOG.md`.
- Guilds split into a core file (rules only) plus annexes read on
  demand; the manifest states which parts each agent reads per phase.
- Resolved entries in growing files are moved to an archive file instead
  of accumulating in the active file.

**Evidence**: The measurements above (guildhall, 2026-12-01); developer
decision of the same date to make the limits blocking.

**Generalization test**: Every Quest installs these Guilds and templates,
and its own growing files are written by the same agents, so every
Quest's context grows the same way without a hard limit.

**Status**: Accepted (2026-12-01), implementation pending.

---

## Proposal: A codebase map and granular modules, owned by existing agents

**Affected Guild**: Architecture Guild, Code Style Guild; Loremaster,
Artificer and Warden templates.

**Context**: No Guild limits the size of a Quest's source files or
functions, and nothing gives an agent an index of the codebase, so an
agent has to explore the whole project to find the part it needs. This
is the code-side half of the context problem in the proposal above and
the prerequisite for the impact analysis in the regression proposal
below.

**Proposed rule**:
- Loremaster defines the folder structure at `/quest-embark` and creates
  `docs/codemap.md`: a short index of modules, what each one does and
  what it depends on.
- Artificer updates the map whenever it adds, moves or removes a module.
  Warden blocks delivery when the map is stale.
- Lint enforces granularity: `max-lines` (300 per file),
  `max-lines-per-function` (50), and `dependency-cruiser` for the
  module boundaries the map declares.
- No new agent. Revisit only if a real Quest shows the existing agents
  can't keep the map current.

**Evidence**: Developer decision (guildhall, 2026-12-01), choosing these
agents over a dedicated new one; no current Guild rule covers source
file size (checked across `guilds/`).

**Generalization test**: Any Quest with more than a handful of modules
hits the same exploration cost, regardless of type or stack.

**Status**: Accepted (2026-12-01), implementation pending.

---

## Proposal: Regression-prevention rules across Testing/QA, Ops/Infra and the agents

**Affected Guild**: Testing/QA Guild, Ops/Infra Guild; Sentinel,
Artificer and Warden templates; `/quest-forge` and `/quest-ship`.

**Context**: No Guild or template mentions regressions (searched
`guilds/` and `templates/` for "regress", 2026-12-01). Sentinel writes
tests for the feature in front of it and Warden reviews that feature's
gaps, but nothing guarantees earlier features still work after feature
N+1 lands. Under the three-phase model, where `/quest-forge` runs once
per feature, this risk grows with every feature.

**Proposed rule**:
1. Run the full test suite, not just the new feature's tests, before
   every `/quest-forge` Checkpoint and before `/quest-ship` deploys.
   Any failure blocks delivery.
2. Record a baseline of passing tests at the start of `/quest-forge`. A
   test that passed in the baseline and now fails is a regression,
   reported separately from a new test failing.
3. Artificer may not modify or delete an existing test to make it pass.
   Any change to an existing test is justified and shown explicitly at
   the Checkpoint.
4. Every bug fix starts with a test that reproduces the bug and fails.
5. Before implementing, list the modules touched and their dependents
   (using `docs/codemap.md`); Warden reviews those areas, not only the
   new code.
6. A delivered Feature Brief's acceptance criteria stay in the suite as
   permanent tests.
7. Automated gates (Ops/Infra Guild): the suite runs in a pre-push hook
   and in CI, coverage may not decrease, and contract tests run against
   the mocks described in `docs/integration-contract.md`.
8. Every regression that escapes is logged in `process-gaps.md` so it
   can feed back into the Guilds.

**Evidence**: The search above (guildhall, 2026-12-01); developer
decision of the same date accepting all eight rules.

**Generalization test**: Any Quest built feature by feature carries the
same risk, regardless of type; nothing about these rules depends on a
particular stack.

**Status**: Accepted (2026-12-01), implementation pending.
