# Changelog

All notable changes to the Guilds distributed by this repository are
logged here, keyed to the `version` field in `guilds/manifest.json`
(`guildhallVersion` once installed into a Quest via `.guildhall-lock.json`
— see `bin/cli.js` and the master spec, section 7). Agent-template
changes (`templates/manifest.json`, `agentTemplatesVersion`) are tracked
independently and are not in scope for this file. When a change also
touches the `guildhall` CLI mechanism itself (`bin/cli.js`), the CLI's
own `package.json` `version` is noted in that entry — it is a third,
independent number from the two above, since `package.json` versions the
npm package/CLI tool, not any Guild or agent-template content.

## [0.1.50 / agentTemplatesVersion 0.1.23] - 2026-12-20

storva proposals, batch A (Testing/QA and Code Style).

### Changed
- **Testing/QA Guild** (`0.1.11` → `0.1.12`) — every agent that edited
  files runs every CI-blocking command before its Checkpoint and lists
  each exit status under "CI checks"; a missing or failing one blocks
  approval. A Brief may authorise test changes by subject; Warden checks
  both directions. A flush of pending React work that changes no
  assertion is hygiene.
- **Code Style Guild** — the naming rules cover test code: a retargeted
  helper, key or constant is renamed. `violation-baseline.md`: every
  editing agent reports a listed file's counted lines and longest
  function, measured with a stated `eslint --stdin` command.
- **Artificer, Sentinel, Warden** (`agentTemplatesVersion` `0.1.22` →
  `0.1.23`) — run and report the CI checks; Warden checks test changes
  by subject and in both directions.

## [0.1.49 / agentTemplatesVersion 0.1.22] - 2026-12-14

quest-ledger review, batch C: four process gaps fixed.

### Changed
- **Documentation Guild** (`0.1.17` → `0.1.18`) — the ADR confirmation
  line wraps at 100 characters.
- **Architecture Guild** (`0.1.21` → `0.1.22`) — codemap rows within 100
  characters.
- **Testing/QA Guild** (`0.1.10` → `0.1.11`) — the agent whose coverage
  run raises the thresholds reports it.
- **`/quest-forge`** (`agentTemplatesVersion` `0.1.21` → `0.1.22`) — an
  approved split proposal goes verbatim to the next Herald; `guildhall
  check` runs after an ADR becomes `Accepted`.

## [0.1.48] - 2026-12-14

quest-ledger proposals review, batch B (eight proposals accepted, one in
another form).

### Changed
- **Testing/QA Guild** (`0.1.9` → `0.1.10`) — order and tie-break tests
  feed records out of order; message assertions match the full text;
  per-file timeouts for slow fixtures; Warden runs coverage once;
  differential proof of a behaviour-preserving refactor; criteria on
  real private data are confirmed by the developer.
- **Code Style Guild** — `lint-config.md`: "Pure folders: globals too".
- **UX/Frontend Guild** (`0.1.7` → `0.1.8`) — form controls that reflect
  URL state are keyed on it.

## [0.1.47 / cli 0.11.2] - 2026-12-14

quest-ledger proposals review, batch A (seven proposals accepted).

### Changed
- **Product/Ideation Guild** (`0.1.17` → `0.1.18`) — widening criteria
  list the assertions they change; URL parameters state edge values; one
  backlog entry per capability that ships alone.
- **Documentation Guild** (`0.1.16` → `0.1.17`) — dated note on an ADR
  that a later Brief refines.
- **Data Guild** — "Versioned file formats".
- **Architecture Guild** (`0.1.20` → `0.1.21`) — integration contract
  splits per operation at its size limit.
- **UX/Frontend Guild** (`0.1.6` → `0.1.7`) — shared display constants.
- **AI/Agents Guild** (`0.1.26` → `0.1.27`) — size limit for contract
  annexes.
- **`bin/cli.js`** (`package.json` `0.11.1` → `0.11.2`) — `check` limits
  `docs/integration-contract/*.md` to 200 lines; a migration turns only
  `## Proposal:`/`## Entry:` sections into entries and keeps any other
  section in `archive/legacy.md`.

## [0.1.46 / cli 0.11.1] - 2026-12-14

storva proposals review, batch C.

### Changed
- **AI/Agents Guild** (`0.1.25` → `0.1.26`) — `quest-progress-schema.md`:
  a `/quest-forge` paused before Herald's Checkpoint is removed from
  `features[]` and its backlog entry goes back to `planned`; resuming
  records the baseline again.
- **`bin/cli.js`** (`package.json` `0.11.0` → `0.11.1`) — the index a
  migration writes keeps only the first Guild name, also when the field
  goes on after a comma or semicolon.

## [0.1.45] - 2026-12-14

storva proposals review, batch B (seven proposals accepted, one reduced).

### Changed
- **Testing/QA Guild** (`0.1.8` → `0.1.9`) — Artificer and Sentinel run
  every blocking CI command before their Checkpoints; hygiene-only test
  edits go in a `test:` commit; stub jsdom's virtual console; restore
  `TZ` to the resolved zone, never by deleting it.
- **UX/Frontend Guild** (`0.1.5` → `0.1.6`) — token contrast pairs are
  unit-test rows; audit scores name the routes they cover.
- **Architecture Guild** (`0.1.19` → `0.1.20`) — a client library's size
  budget is per route chunk, after `next build`.

## [0.1.44] - 2026-12-14

storva proposals review, batch A (six proposals accepted).

### Changed
- **Product/Ideation Guild** (`0.1.16` → `0.1.17`) — examples in
  acceptance criteria must be data the schema accepts; deferring work
  into a `planned` backlog entry re-checks its size.
- **Monitoring Guild** (`0.1.8` → `0.1.9`) — "Incident response": save
  logs first on short-retention plans; an empty log query is green only
  if a known request appears in it.
- **Documentation Guild** (`0.1.15` → `0.1.16`) — "README format": a
  "What it does" list under the title, kept by Scribe.
- **Ops/Infra Guild** (`0.1.12` → `0.1.13`) — pin the Node major in
  `engines` on Vercel.

## [0.1.43 / agentTemplatesVersion 0.1.21 / cli 0.11.0] - 2026-12-14

One file per proposal and process gap (ADR 0012, steps 2 to 4).

### Changed
- **AI/Agents Guild** (`0.1.24` → `0.1.25`) — new "How the two logs are
  stored": `guild-proposals/` and `process-gaps/` are folders with a
  `README.md` index, one `YYYY-MM-DD-slug.md` per entry and `archive/`.
  Size limits: index 200 lines, one entry 80.
- **All Guilds** — references to `guild-proposals.md` and
  `process-gaps.md` now name the folders; no rule changed.
- **Agents and skills** (`agentTemplatesVersion` `0.1.20` → `0.1.21`) —
  Herald, Loremaster, Quartermaster and the three phase skills name the
  folders; the skills point to the folder's `README.md` for its rules.
- **`bin/cli.js`** (`package.json` `0.10.0` → `0.11.0`) — `init` and
  `update` create `guild-proposals/README.md` and `process-gaps/README.md`;
  `update` migrates a single-file log into one file per `## ` entry plus
  an index, moving `<log>-archive.md` to `archive/legacy.md`, and only
  then removes the old files. `review-proposals` reads the folders (not
  `archive/`) and flags the old format. `check`: index 200 lines, entry 80.

## [0.1.42 / agentTemplatesVersion 0.1.20] - 2026-12-14

Per-Quest model override (ADR 0011, step 5).

### Changed
- **AI/Agents Guild** (`0.1.23` → `0.1.24`) — "Agent model choice": a
  Quest overrides an agent's model in `.claude/quest-manifest.json`
  (`modelOverrides`), never by editing the agent file.
- **`bin/cli.js`** (`package.json` `0.9.0` → `0.10.0`) — `update` keeps
  `modelOverrides` when it re-copies the manifest and, on every run, sets
  each agent's `model:` to its override or back to the template's; it
  stops before writing anything if an override names an agent the Quest
  lacks or isn't a model name or id.

## [0.1.41 / agentTemplatesVersion 0.1.20] - 2026-12-14

Explicit model per agent (ADR 0011, steps 3 and 4).

### Changed
- **AI/Agents Guild** (`0.1.22` → `0.1.23`) — "Agent model choice": every
  agent file declares `model:`; judgment roles take the most capable
  model, volume roles a cheaper one.
- **Agents** — `model: opus` for Herald, Loremaster and Warden;
  `model: sonnet` for Artificer, Sentinel, Quartermaster and Scribe.
- **`bin/cli.js`** (`package.json` `0.8.0` → `0.9.0`) — `check` fails on
  an agent file (`.claude/agents/`, a Quest's own agents included) whose
  frontmatter has no `model:`; the report reads "Markdown check" and
  counts failing files.

## [0.1.40 / agentTemplatesVersion 0.1.19] - 2026-12-04

Feature size cap (ADR 0010, step 5).

### Changed
- **Product/Ideation Guild** (`0.1.15` → `0.1.16`) — "Feature size: one
  Artificer pass" in the Feature Brief Mode annex: Herald proposes
  slices before writing a Brief with more than six acceptance criteria,
  more than one new `/lib` module or screen, or a part usable alone.
- **Herald** — checks size first in Feature Brief Mode.
- **`/quest-forge`** — a split proposal ends the turn with no
  `features[]` entry; the slice Herald writes becomes the run's feature.

## [0.1.39 / agentTemplatesVersion 0.1.18] - 2026-12-04

Fix mode for the Warden fix cycle (ADR 0010, step 4).

### Changed
- **AI/Agents Guild** (`0.1.21` → `0.1.22`) — `.quest-progress.json`
  gains optional `features[].fixFindings`: the findings the developer
  asked to fix, kept on disk across `/clear`.
- **`/quest-forge`** — the Warden Checkpoint writes `fixFindings` on a
  fix and removes it on approval; Artificer and Sentinel run in fix mode
  while it exists.
- **Artificer, Sentinel** — new "Fix mode": read the findings, the files
  involved and the Guild sections cited instead of the full list; change
  or test only what the findings name.

## [0.1.38 / agentTemplatesVersion 0.1.17] - 2026-12-04

Section-scoped reading for `/quest-forge` agents (ADR 0010, step 3).

### Changed
- **AI/Agents Guild** (`0.1.20` → `0.1.21`) — "Standard agent prompt
  structure": a required-reading list may name sections; the agent reads
  those plus the "Annexes" index and skips Purpose, "Out of scope" and
  "Enforcement maturity". A file with no sections named is read whole.
- **Artificer** — implementation mode reads named sections only; scaffold
  and adopt modes still read each Guild whole.
- **Sentinel** — reads Testing/QA's "Rules" and two AI/Agents sections.
- **Warden** — reads every Guild whole, as the check on the agents above.

### Added
- ADR 0010, "Lower token use in `/quest-forge`".

## [0.1.37 / agentTemplatesVersion 0.1.16] - 2026-12-04

Lower token use in `/quest-forge`: every full-suite run read the
per-test output.

### Changed
- **Testing/QA Guild** (`0.1.7` → `0.1.8`) — new "Running the suite" in
  the regression annex: a reporter with counts and failures only
  (`vitest run --reporter=dot --silent`), coverage as totals
  (`text-summary`) and only in steps that report it, one file re-run to
  inspect a failure. The baseline no longer uses the JSON reporter.
- **Artificer, Sentinel, Warden, Quartermaster, `/quest-forge`** — point
  their suite runs at that section; Artificer, Warden and the baseline
  run without coverage.

## [0.1.36 / agentTemplatesVersion 0.1.15] - 2026-12-04

From storva's second `/quest-adopt` upgrade (its PR #5).

### Fixed
- **`/quest-adopt`** — `docs/conformance.md` is written before the first
  Checkpoint and keeps every row not done, not only "tooling"; in an
  upgrade Loremaster gets the Guild diff and the old `docs/architecture.md`
  as files; `guildhall check` runs again after a step's last commit.
- **Loremaster** — compares old and new text before its Checkpoint.
- **Ops/Infra Guild** (`0.1.11` → `0.1.12`) — Lighthouse report kept in a
  folder that is not hidden, without the bypass secret; what replaces
  branch protection where it is unavailable.

### Changed
- **`/quest-adopt`** — "accept" needs an ADR only for design or code;
  new decision "closed".
- **Documentation Guild** (`0.1.14` → `0.1.15`) — confirmation line of a
  moved ADR.

## [0.1.35 / agentTemplatesVersion 0.1.14 / cli 0.8.0] - 2026-12-03

### Added
- **Architecture Guild** (`0.1.18` → `0.1.19`) — codemap "Features" section
  for flat folders over 20 files; `docs/architecture.md` at most 300 lines.
- **AI/Agents Guild** (`0.1.19` → `0.1.20`) — the new limit in "Size
  limits"; Loremaster and Warden follow both rules.
- **`bin/cli.js`** (`package.json` `0.7.0` → `0.8.0`) — `check` covers
  `docs/architecture.md`. A Quest over the limit fails CI once it pins
  this version.
- **Archives** — `agentTemplatesVersion` `0.1.5` and `0.1.6` moved.

## [0.1.34 / agentTemplatesVersion 0.1.13] - 2026-12-03

From storva's `/quest-adopt` upgrade (its PR #4).

### Changed
- **Ops/Infra Guild** (`0.1.10` → `0.1.11`) — jobs after a skippable job;
  secret scan permission on PRs; Quests not linked to Vercel; Dependabot
  commits on `main`; coverage ratchet rounds down; CI-only secrets in
  `.env.example`.
- **Code Style Guild** — `lint-config.md` sets `tsPreCompilationDeps`, so
  type-only imports are checked. No own changelog; this is the record.
- **`/quest-adopt`** — the baseline has its own commit; new decision
  "tooling" for work that is not a feature.
- **ADR 0009** — upgrade validated; adoption unproven.

## [0.1.33 / agentTemplatesVersion 0.1.12] - 2026-12-03

### Added
- **`/quest-adopt`** skill (ADR 0009): adoption of existing code, or upgrade
  of a Quest after `guildhall update`. Herald, Loremaster, Artificer and
  Warden gain Adopt mode; Sentinel gains Characterization mode.
- **AI/Agents Guild** (`0.1.18` → `0.1.19`) — the skill in the orchestration
  model; `docs/conformance.md`; `features[].characterization`.
- **Product/Ideation Guild** (`0.1.14` → `0.1.15`) — "Adopt mode".
- **Testing/QA Guild** (`0.1.6` → `0.1.7`) — "Characterizing untested code".

### Changed
- **`/quest-embark`** stops on a project that already has code;
  **`/quest-forge`** and **`/quest-ship`** stop on an unfinished upgrade.
- **`bin/cli.js`** (still `0.7.0`) — `check` covers
  `docs/conformance.md` (150 lines).
