# AI/Agents Guild — Changelog

> Annex of `guilds/ai-agents.md` (see its "Annexes" index). Read when:
> tracing why a rule changed. Not part of the rules; newest first.
> A section cited as "above" or "below" may live in `guilds/ai-agents.md` or
> another annex; its "Annexes" index says where.

- **0.1.34** (2026-12-30) — `guild-maintenance.md`, "Cross-guild
  synchronization": closing a gap leaves a pointer to the closing rule.
  `agent-reviewed`; the automated check it described never existed. A
  decision made in the master spec updates the Guilds the same way.
- **0.1.33** (2026-12-30) — new annex `orchestrator-conduct.md`: decisions
  asked as options, one Checkpoint format, commits, pushes and pull
  requests only on the developer's yes. ADR 0017.
- **0.1.32** (2026-12-30) — `orchestration.md`: the project is called
  Guildhall; no rule changed (ADR 0016).
- **0.1.31** (2026-12-22) — `output-locations.md`: Loremaster writes
  `guilds/stack/` when the stack is `custom` (ADR 0015).
- **0.1.30** (2026-12-21) — `quest-progress-schema.md`: `deploys[].commit`,
  and an empty `featuresIncluded` for a ship of other app changes.
- **0.1.29** (2026-12-21) — `orchestration.md`: Quartermaster promotes the
  staged deployment; the `/quest-ship` "Next step" example follows. ADR 0014.
- **0.1.28** (2026-12-21) — `orchestration.md`: the "Next step" line ends
  every final Checkpoint and any that needs the developer to act; the
  orchestration model says the developer promotes the staged deployment.
  ADR 0013.
- **0.1.27** (2026-12-14) — "Size limits": `docs/integration-contract/<op>.md`,
  200 lines. From quest-ledger.
- **0.1.26** (2026-12-14) — `quest-progress-schema.md`: a `/quest-forge`
  paused before Herald's Checkpoint is removed from `features[]`;
  resuming records the baseline again. From storva.
- **0.1.25** (2026-12-14) — new "How the two logs are stored":
  `guild-proposals/` and `process-gaps/` are folders, one file per entry,
  a `README.md` index and `archive/` (ADR 0012). New size limits.
- **0.1.24** (2026-12-14) — "Agent model choice": a Quest overrides an
  agent's model in `.claude/quest-manifest.json`, `modelOverrides`, kept
  and reapplied by `update` (ADR 0011).
- **0.1.23** (2026-12-14) — new "Agent model choice" in the
  orchestration annex: every agent file declares `model:`, checked by
  `guildhall check` (ADR 0011).
- **0.1.22** (2026-12-04) — `.quest-progress.json` schema gains optional
  `features[].fixFindings`, which puts a fix pass in fix mode (ADR 0010).
- **0.1.21** (2026-12-04) — "Standard agent prompt structure": a
  required-reading list may name sections; the agent reads those plus
  the "Annexes" index (ADR 0010).
- **0.1.20** (2026-12-03) — "Size limits": `docs/architecture.md`, 300.
- **0.1.19** (2026-12-03) — `/quest-adopt` in the orchestration model,
  output locations and size limits (`docs/conformance.md`, 150);
  `features[].characterization` in the schema (ADR 0009).
- **0.1.18** (2026-12-03) — `.quest-progress.json` schema gains optional
  `foundation.origin` and `upgrades` (ADR 0009).
- **0.1.17** (2026-12-03) — `.quest-progress.json` schema documents
  `features[].note`, already used in practice (Testing/QA "Known
  defects"; cross-guild sync).
- **0.1.16** (2026-12-02) — "Per-agent Checkpoints": an approval also
  flips the agent's `Proposed` ADRs to `Accepted` (Documentation
  Guild, "ADR format").
- **0.1.15** (2026-12-01) — `.quest-progress.json` schema gains
  `features[].baseline` (suite result at the start of `/quest-forge`);
  escaped regressions are always logged in `process-gaps.md`. Both from
  the Testing/QA Guild's "Regression prevention" (cross-guild sync).
- **0.1.14** (2026-12-01) — Annex `output-locations.md`: new entry for
  `docs/codemap.md` (Loremaster first, then Artificer). Evidence: ADR 0008.
- **0.1.13** (2026-12-01) — "Size limits for agent-read markdown": new
  row for skill reference files (200 lines), and archives are named
  `<name>-archive.md` next to the active file.
- **0.1.12** (2026-12-01) — Split into a core file (rules every agent
  needs on every task) plus six annexes in `guilds/ai-agents/`, listed
  in the core file's new "Annexes" section with when to read each. No
  rule text changed except: the output-locations table became a list
  (line width), and "above/below" pointers now name the annex. Evidence:
  the core file was 731 lines against the 250-line limit.
- **0.1.11** (2026-12-01) — Added "Size limits for agent-read
  markdown": a maximum line count per file type (spec, Guild core and
  annex, agent template, skill, ADR, changelog, and the growing Quest
  files), a 100-character line-width limit, and how to get back under
  a limit (move history out, split detail into annexes, archive
  resolved entries). Enforced by `guildhall check`.
  "Out of scope" 's token-budget gap now notes what this rule covers.
  Evidence: `guild-proposals-archive.md`, "Hard size limits for every markdown
  file agents read" (2026-12-01).
- **0.1.10** (2026-08-30) — "Standard agent output locations" gained two
  rows for the Architecture Guild's new "External dependencies —
  mocking and the integration contract": Loremaster's
  `docs/integration-contract.md` skeleton at `/quest-embark`, and
  Artificer's `mocks/` fixtures plus incremental contract entries at
  `/quest-embark` (scaffold) and each relevant `/quest-forge`. Both only
  apply when Herald's Vision Mode intake flagged an external dependency
  — not every Quest gets these outputs. "Agent roles and decision
  authority" 's Architect row now also names the mocking-strategy
  decision explicitly, same deviation-flagging treatment as the default
  stack. Cross-guild synchronization with the Architecture Guild's
  `0.1.11`. Evidence: developer feedback that Quests depending on
  another unbuilt application had no standard way to stay independently
  testable, 2026-08-30.
- **0.1.9** (2026-08-30) — Added "Per-agent Checkpoints — a human
  approval after every step, in every skill": a Checkpoint now follows
  every named agent's completed work in all three Quest-phase skills, not
  just the two points the previous revision described (end of
  `/quest-embark`, every `/quest-ship` run). Applies with no exceptions —
  every agent handoff, the `/quest-forge` fix-retry cycle after a flagged
  Warden review, and the last agent in each skill (which previously ended
  the skill's turn without a dedicated approval of its own). Retires the
  old combined Quest Brief + architecture Checkpoint in favor of two
  separate ones (after Herald, after Loremaster); `/quest-ship`'s
  pre-deploy scope Checkpoint is unchanged and now sits alongside two new
  ones, after Quartermaster and after Scribe. Reworked "Orchestration
  model" 's per-skill bullets and its Checkpoint-count paragraph to point
  at this new rule instead of describing "two kinds of point." Reworked
  "`.quest-progress.json` — schema for the three-phase model"
  (`version` `"2.0"` → `"3.0"`): `foundation`, every `features[]` entry,
  and every `deploys[]` entry now carry a `steps` object tracking each
  involved agent's own `status`/`checkpoint` individually, and a phase's/
  feature's overall `status` only reaches `done` once every one of its
  `steps` entries does. Evidence: developer feedback that agent reports
  were getting lost in a large conversation because the next agent had
  already started acting on one before a human had a real chance to read
  it, 2026-08-30.
- **0.1.8** (2026-08-26) — Replaced every reference to the retired
  linear twelve-step flow with the three independently invocable
  Quest-phase skills — `/quest-embark` (once per Quest), `/quest-forge
  <feature>` (repeatable, once per feature), `/quest-ship` (repeatable,
  on demand) — across "Agent roles and decision authority" and "Standard
  agent output locations". Added a new "Orchestration model — three
  Quest-phase skills" section describing the three skills themselves and
  the rule that a human Checkpoint now happens at two *kinds* of point
  rather than two fixed steps: the end of `/quest-embark`, and every
  `/quest-ship` run (so it can recur several times per Quest, not just
  once). Added a new "`.quest-progress.json` — schema for the
  three-phase model" section, replacing the old single `steps` map with
  three sections (`foundation`, `features`, `deploys`) and a worked
  example. "Standard agent output locations" now also lists
  `docs/feature-backlog.md` and `docs/features/<slug>.md` as Herald
  outputs, both written by `/quest-embark`/`/quest-forge` respectively.
  The retired `/quest-flow` skill itself is out of scope for this entry
  — handled separately. Evidence: process change following
  calculator-quest retrospective, 2026-08-25.
- **0.1.7** (2026-08-25) — Added "Logging a `process-gaps.md` entry": a
  new mandatory rule requiring any agent that concludes "this is real,
  but not my scope to act on or log as a Guild proposal right now" to
  record that conclusion in `process-gaps.md`, rather than leaving it
  implicit in `.quest-progress.json` (or equivalent progress-tracking
  state). `process-gaps.md` is now scaffolded by `guildhall init` the
  same way `guild-proposals.md` is, and `guildhall review-proposals`
  surfaces both, in separate sections (`bin/cli.js`; guildhall/CLI's own
  `package.json` version bumped alongside this Guild — see the root
  `CHANGELOG.md`). No severity tag exists yet — left open on purpose,
  per the same entry's "Not yet decided" note. Evidence:
  calculator-quest, steps 8 (Warden) and 11 (Quartermaster).
- **0.1.4** (2026-08-25) — Added "Standard agent output locations": a
  cross-cutting table mapping each flow agent (Herald, Loremaster,
  Artificer, Sentinel, Warden, Quartermaster, Scribe) to its expected
  output location, filled in from what's already defined elsewhere (or
  marked "not yet standardized" where nothing is). Formalizes
  `docs/architecture.md` as the Loremaster's output location, replacing
  the ad hoc convention calculator-quest used with no Guild to point at.
  The Architecture Guild's Purpose now cross-references the Loremaster
  row instead of leaving the location undefined (same commit — cross-
  guild synchronization). Evidence: calculator-quest, step 3
  (Loremaster).
- **0.1.3** (2026-08-25) — Added a short cross-reference from the
  Product agent's entry in "Agent roles and decision authority" to the
  Product/Ideation Guild's new "`type` as a default to confirm, not a
  decision made from scratch" rule, instead of duplicating that rule's
  text here. Evidence: calculator-quest, step 2 (Herald). Tracked under
  the shared `guilds/manifest.json` version — see the root
  `CHANGELOG.md` and the README's "Adding or editing a guild" section for
  the versioning convention.
