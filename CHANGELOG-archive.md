# Changelog archive

Older entries of `CHANGELOG.md`, moved here to keep the active file
within its size limit (`guilds/ai-agents.md` annex `guild-maintenance.md`,
"Size limits for agent-read markdown"). Agents do not read this file by
default. Newest first.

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

## [0.1.32] - 2026-12-03

### Added
- **Code Style Guild** — annex `violation-baseline.md` (ADR 0009): existing
  violations are recorded once, at `/quest-adopt`; only new ones block.
  No own changelog; this is the record.
- **AI/Agents Guild** (`0.1.17` → `0.1.18`) — progress schema gains
  optional `foundation.origin` and `upgrades`.
- **Archives** — entries `0.1.21` to `0.1.23` moved.

## [cli 0.7.0] - 2026-12-03 (ADR 0009)

### Changed
- **`bin/cli.js`** (`package.json` `0.6.0` → `0.7.0`) — `update` selects
  Guilds and agents by `questType`, removes retired agents and skills
  (only names in the lock or a fixed list), creates missing living files
  even at the same version, and ends with the size-check report. `init`
  refuses a directory with a lock, and one where it would overwrite
  files.
- **Tests** — `test/cli.test.js` (`npm test`, `node:test`, no
  dependencies); the README's release procedure runs it.

## [0.1.31 / agentTemplatesVersion 0.1.11] - 2026-12-03

Sixth and last batch of storva's `guild-proposals.md` review (batch F).

### Added
- **Architecture Guild** (`0.1.17` → `0.1.18`) — optional `/hooks`;
  adapter sub-folders of `/lib`.
- **Product/Ideation Guild** (`0.1.13` → `0.1.14`) — "Data and surfaces
  shared between features". **Data Guild** points to it.
- **Code Style Guild** — theme files; `dependency-cruiser` covers
  `/hooks` (`hooks-below-ui`). No own changelog; this is the record.

### Changed
- **Testing/QA Guild** (`0.1.5` → `0.1.6`) — a regression is never
  accepted as-is; hooks with logic need a test.
- **Code Style Guild** — the language scan is tagged agent-reviewed: no
  CI step ever ran it. Typographic punctuation is allowed.
- **Templates** (`0.1.10` → `0.1.11`) — Herald, Warden and
  `/quest-forge` follow the rules above.

## [0.1.30 / agentTemplatesVersion 0.1.10] - 2026-12-03

Fifth batch of storva's `guild-proposals.md` review (batch E).

### Added
- **Ops/Infra Guild** (`0.1.9` → `0.1.10`) — annex `pipeline-cases.md`:
  Dependabot PRs skip PR hygiene by author, Lighthouse Preview recipe
  (unproven), and the gates for a Quest that commits to `main`.

### Changed
- **Monitoring Guild** (`0.1.7` → `0.1.8`) — analytics exception.
- **Code Style Guild** — standard `.prettierignore`; Dependabot pointer.
- **Security Guild** — Dependabot skips only PR hygiene (cross-guild
  sync). Neither Guild has its own changelog; this entry is the record.
- **Templates** (`0.1.9` → `0.1.10`) — Artificer scaffolds
  `.prettierignore` and `dependabot.yml`; Warden, Quartermaster and
  `/quest-ship` report `manually verified` / `unverified`.
- **Archives** — entries `0.1.18` to `0.1.20` moved.

## [0.1.29 / agentTemplatesVersion 0.1.9] - 2026-12-03

Fourth batch of storva's `guild-proposals.md` review (batch D).

### Added
- **Testing/QA Guild** (`0.1.4` → `0.1.5`) — annex `test-techniques.md`;
  "Known defects" in `regression.md` (`it.fails` only with recorded
  developer acceptance, never for a regression); shared helpers in
  `testing/`; alias resolution from `tsconfig.json` without naming the
  plugin; axe matchers must work and type-check. Its changelog moved to
  an annex.

### Changed
- **AI/Agents Guild** (`0.1.16` → `0.1.17`) — schema documents
  `features[].note`.
- **Architecture Guild** (`0.1.16` → `0.1.17`) — optional `/testing`.
- **UX/Frontend Guild** — contrast is not checked by axe in jsdom.
- **Templates** (`0.1.8` → `0.1.9`) — Sentinel, Warden and
  `/quest-forge` apply "Known defects"; Sentinel reads the new annex.

## [0.1.28] - 2026-12-03

Third batch of storva's `guild-proposals.md` review (batch C).

### Added
- **UX/Frontend Guild** (`0.1.4` → `0.1.5`) — annex
  `interaction-patterns.md` (modals, unavailable controls, reordering,
  accessible names, decimal inputs, auto-saved forms); `borderStrong`
  token role; table of default pairs that fail WCAG AA; optional
  `/styles/controls.ts`. Existing Quests add `borderStrong` to
  `tokens.ts` when they update.

### Changed
- **Security Guild** — "Input validation" points to the form rules
  (cross-guild sync). No rule changed.

## [0.1.27] - 2026-12-03

Second batch of storva's `guild-proposals.md` review (batch B).

### Added
- **Data Guild** — annex `client-side-persistence.md`: IndexedDB (Dexie)
  default when there is no backend, append-only schema history, never
  writing to a newer database, unreadable records, modeling, and
  export/import backup. The core file is scoped to server databases.
- **Architecture Guild** (`0.1.15` → `0.1.16`) — annex `offline-pwa.md`:
  Serwist default, static offline routes, update prompt, offline
  client-side navigation, the offline check, and a dated recipe.

### Changed
- **Testing/QA Guild** — the e2e gap points to the offline check
  (cross-guild sync). No rule changed.
- **`docs/spec.md`** — section 1 versions, not updated in 0.1.26.

## [0.1.26 / agentTemplatesVersion 0.1.8] - 2026-12-02

First batch of storva's `guild-proposals.md` review (batch A).

### Changed
- **Product/Ideation Guild** (`0.1.12` → `0.1.13`) — the core file no
  longer says a Feature Brief has no Checkpoint (stale since ADR 0006).
  Feature Brief Mode drafts bounded open calls with proposed defaults,
  listed under "Open questions / assumptions" for its Checkpoint. New
  rule "Amending an approved Quest Brief from a `/quest-forge`
  Checkpoint": edited in place, with a note naming that Checkpoint and
  the replaced wording; no ADR unless architectural.
- **Documentation Guild** (`0.1.13` → `0.1.14`) — "ADR format": an
  agent-written ADR starts `Proposed`; the orchestrating skill flips it
  to `Accepted` with a confirmation line when its Checkpoint is
  approved.
- **AI/Agents Guild** (`0.1.15` → `0.1.16`) — "Per-agent Checkpoints"
  points to that flip.
- **Templates** (`0.1.7` → `0.1.8`) — `/quest-embark` and
  `/quest-forge` checkpoint references apply the ADR flip; Scribe flags
  an `Accepted` ADR with no confirmation line.

## [0.1.25] - 2026-12-01

### Changed
- **Code Style, Data, Monitoring, Security, Testing/QA, UX/Frontend,
  Ops/Infra Guilds** — wording only: every remaining reference to the
  retired numbered flow ("development flow step N", "(step 8)",
  "step-10 verification") now names the skill or agent. Ops/Infra's
  "Framework Preset: vercel.json and step-10 verification" is renamed
  "... first-deploy verification". Historical evidence lines
  ("calculator-quest, step N") are kept as written. No rule changed.
- **ADR 0008** marked implemented; `docs/spec.md` section 1 reports the
  cycle as closed.

Validated: `guildhall check` passes on guildhall (65 files); `init` for
`web-app`, `api`, `cli` and `script` produces Quests that pass `check`;
`update` and `review-proposals` run clean; the packed tarball contains
`bin/`, `guilds/` and `templates/` and its CLI works.

## [0.1.24 / cli 0.6.0] - 2026-12-01

### Changed
- **`bin/cli.js`** (`package.json` `0.5.1` → `0.6.0`) — `init` scaffolds
  `docs/codemap.md` (empty Modules / Entry points / External boundaries)
  and records `cliVersion` in `.guildhall-lock.json`; `init` and
  `update` print the pinned CI command
  `npx --yes github:renangirardi/guildhall#v<cliVersion> check .`
  (`update` also refreshes `cliVersion`). Agent list output no longer
  shows retired step numbers.
- **`package.json`** — `files` now includes `templates/` (needed for
  installs from git/npm, which previously shipped without agents and
  skills); `license` corrected to `MIT` to match `LICENSE`.
- **Ops/Infra Guild** (`0.1.7` → `0.1.8`) — CI step 4 names the pinned
  `npx` command for the markdown size check.
- **README / `docs/spec.md`** — how to run the CLI without a local
  checkout; every CLI version gets a `v<version>` git tag.

## [agentTemplatesVersion 0.1.7] - 2026-12-01

### Changed
- **Skills** — the three "Known gap" notes are gone (agents were
  rewritten in 0.1.5/0.1.6), and so are the delegation instructions that
  compensated for stale templates.
  - `/quest-embark`: Herald's Vision Mode runs as two delegations
    (intake questions, end of turn; then drafting with the answers);
    Loremaster's Checkpoint presents `docs/codemap.md`; Artificer runs
    in scaffold mode.
  - `/quest-forge`: records `features[].baseline` before Herald; new
    "Suite gate" — Artificer, Sentinel and Warden Checkpoints open with
    the "Suite" block, and a regression, new failure or unjustified test
    edit blocks approval unless the developer explicitly accepts it.
    Artificer runs in implementation mode with the codemap; Warden gets
    the impact list.
  - `/quest-ship`: Quartermaster runs the full suite before deploying.
- **`docs/spec.md`** — section 4's known-gap note removed; section 1's
  cycle status updated.

Older entries (`0.1.23`, `agentTemplatesVersion` `0.1.6` and earlier):
`CHANGELOG-archive.md`.

## [agentTemplatesVersion 0.1.6] - 2026-12-01

### Changed
- **Sentinel, Warden, Quartermaster, Scribe** rewritten for the
  three-phase model (second half of the agent rewrite, ADR 0008); all
  seven agents now pass `guildhall check`.
  - **Sentinel**: one permanent test per acceptance criterion, contract
    tests, full suite classified against the baseline, never weakens an
    existing test; reports the "Suite" block.
  - **Warden**: reviews the impact list, not only the diff; blocking
    findings for regressions, unjustified test changes, a stale codemap,
    size/boundary violations; still flag-only (no Write/Edit).
  - **Quartermaster**: full suite and every blocking check (now
    including `lint:deps` and `guildhall check`) before deploy;
    rollback gate unchanged and still instruction-only.
  - **Scribe**: incremental README per `/quest-ship`, consistency
    checks, and archives resolved entries to keep files within limits.
- `templates/manifest.json` note no longer cites retired step numbers.

## [agentTemplatesVersion 0.1.5] - 2026-12-01

### Changed
- **Herald, Loremaster, Artificer** rewritten for the three-phase model
  (first half of the agent rewrite, ADR 0008); each now under 100 lines.
  - **Herald**: two explicit modes. Vision Mode runs the fixed intake
    round before drafting (the old "never a full intake form" line is
    gone); Feature Brief Mode writes criteria that become permanent
    tests and flags behavior changes to earlier features.
  - **Loremaster**: also writes the first `docs/codemap.md` and the
    `docs/integration-contract.md` skeleton when a dependency is
    flagged; reads Guild core files plus only the annexes it needs.
  - **Artificer**: scaffold mode sets up size-limit lint,
    dependency-cruiser, ratcheting coverage and the pre-push hook;
    implementation mode starts from the codemap and an impact list,
    never bends existing tests, writes a failing test before a fix,
    keeps the codemap current and reports the regression "Suite" block.

Guild versions untouched.

## [0.1.23] - 2026-12-01

### Added
- **Ops/Infra Guild** (`0.1.6` → `0.1.7`) — new rule "Regression gates":
  a `husky` pre-push hook runs the full suite (fast feedback; CI stays
  the gate); `/lib` coverage thresholds ratchet up via Vitest
  `coverage.thresholds.autoUpdate` and CI fails below them; one contract
  test per `docs/integration-contract.md` entry validates its mock
  fixture. CI step 4 now also runs `npm run lint:deps` and
  `guildhall check .`; both join the deploy-safety blocking list. The
  two long rationale paragraphs moved to new annex `rationale.md`.

### Changed
- **Testing/QA Guild** (`0.1.2` → `0.1.3`) — 80% `/lib` coverage is a
  floor that ratchets up (cross-guild sync).
- **Architecture Guild** (`0.1.14` → `0.1.15`) — "External
  dependencies" names the contract test per entry (cross-guild sync).

`guildhall check` in a Quest's CI needs the CLI available there; that
distribution question is handled with the `init` changes (ADR 0008).

## [0.1.22] - 2026-12-01

### Added
- **Testing/QA Guild** (`0.1.1` → `0.1.2`) — new rule "Regression
  prevention": full suite before every closing Checkpoint and before
  deploy; a baseline recorded at the start of `/quest-forge`; existing
  tests never edited to pass without a justifying Feature Brief line;
  bug fixes start with a failing test; impact analysis from
  `docs/codemap.md`; acceptance criteria become permanent tests;
  escaped regressions go to `process-gaps.md`. Procedure and the
  Checkpoint report format in new annex `guilds/testing-qa/regression.md`.
  Purpose now names the three-phase skills instead of retired steps.

### Changed
- **AI/Agents Guild** (`0.1.14` → `0.1.15`) — `.quest-progress.json`
  schema gains `features[].baseline`; "Logging a `process-gaps.md`
  entry" says escaped regressions are always logged (cross-guild sync).

## [0.1.21] - 2026-12-01

### Added
- **Code Style Guild** — new rule "File size, function size and module
  boundaries": source files at most 300 lines, functions at most 50
  (test files exempt from the function limit), enforced by ESLint
  `max-lines` / `max-lines-per-function`; `dependency-cruiser` forbids
  circular imports and `/lib` importing from `/components` or `/app`.
  Exact config in new annex `guilds/code-style/lint-config.md`.

### Changed
- **Architecture Guild** (`0.1.13` → `0.1.14`) — "Separation of
  concerns" enforcement points to the new blocking `lib-stays-pure`
  rule instead of an agent-review-only flag (cross-guild sync).

The CI step for `depcruise` is added to the Ops/Infra Guild in a later
step of the same change (ADR 0008).

## [0.1.20] - 2026-12-01

### Added
- **Architecture Guild** (`0.1.12` → `0.1.13`) — new rule "Codebase map
  and module granularity": every Quest keeps `docs/codemap.md` (modules,
  responsibility, dependencies, entry points, external boundaries;
  format in new annex `guilds/architecture/codemap.md`). Loremaster
  writes the first version at `/quest-embark`, Artificer updates it in
  every change that alters modules, Warden fails a review when it no
  longer matches the code. A module has one responsibility.
- **AI/Agents Guild** (`0.1.13` → `0.1.14`) — annex
  `output-locations.md` lists `docs/codemap.md`.

Agent templates and `init` scaffolding pick this up in later steps of
the same change (ADR 0008).

## [0.1.19 / agentTemplatesVersion 0.1.4 / cli 0.5.1] - 2026-12-01

### Changed
- **AI/Agents Guild** (`0.1.12` → `0.1.13`) — size limits gain a row
  for skill reference files (200 lines); archives are named
  `<name>-archive.md` next to the active file.
- **Skills** (`agentTemplatesVersion` `0.1.3` → `0.1.4`) — the three
  `SKILL.md` files are back under 200 lines (315/254/214 → 198/190/197):
  shorter frontmatter descriptions, a 4-line "Known gap" note instead of
  the long one, and situational detail moved to `references/` next to
  each `SKILL.md` (`/quest-embark`: Checkpoints and progress file;
  `/quest-forge`: feature argument, turn end, Warden Checkpoint
  outcomes; all three: naming note). No orchestration rule changed.
- **`bin/cli.js`** (`package.json` `0.5.0` → `0.5.1`) — `guildhall
  check` enforces the new skill-reference row.
- **Archives** — entries `0.1.14` and older moved to
  `CHANGELOG-archive.md`; the resolved and the four accepted entries of
  `guild-proposals.md` moved to `guild-proposals-archive.md`, and the
  three open entries got titles under 100 characters.

## [0.1.18] - 2026-12-01

### Changed
Five more Guilds split into a core file plus annexes in
`guilds/<id>/`, each indexed in the core file's new "Annexes" section.
No rule changed; every Guild core file is now under 250 lines.
- **Architecture Guild** (`0.1.11` → `0.1.12`, 388 → 207 lines) —
  annexes `external-dependencies.md`, `scope-and-maturity.md`,
  `changelog.md`.
- **UX/Frontend Guild** (`0.1.2` → `0.1.3`, 360 → 198 lines) — annexes
  `default-tokens.md`, `scope-and-maturity.md`, `changelog.md`.
- **Documentation Guild** (`0.1.12` → `0.1.13`, 321 → 227 lines) —
  annexes `post-incident.md`, `scope-and-maturity.md`, `changelog.md`.
- **Ops/Infra Guild** (`0.1.5` → `0.1.6`, 302 → 220 lines) — annexes
  `vercel-preset.md`, `scope-and-maturity.md`, `changelog.md`.
- **Code Style Guild** (263 → 209 lines) — annex
  `scope-and-maturity.md`. This Guild has no changelog of its own; this
  entry is its record.

## [0.1.17] - 2026-12-01

### Changed
- **Product/Ideation Guild** (`0.1.11` → `0.1.12`) — split into a core
  file (`guilds/product-ideation.md`, 595 → 220 lines: both modes,
  verifiable acceptance criteria, explicit out-of-scope, too-vague
  ideas) plus four annexes in `guilds/product-ideation/`:
  `vision-mode.md`, `feature-brief-mode.md`, `scope-and-maturity.md`,
  `changelog.md`. No rule changed.
- **AI/Agents Guild** annexes (no version change) — every annex header
  of both split Guilds now says that a section cited as "above" or
  "below" may live in the core file or another annex, and to use the
  core file's "Annexes" index to find it.

## [0.1.16] - 2026-12-01

### Changed
- **AI/Agents Guild** (`0.1.11` → `0.1.12`) — split into a core file
  (`guilds/ai-agents.md`, 731 → under 200 lines) plus six annexes in
  `guilds/ai-agents/`: `orchestration.md`, `quest-progress-schema.md`,
  `output-locations.md`, `proposals-and-gaps.md`,
  `guild-maintenance.md`, `changelog.md`. The core file's "Annexes"
  section says when each is read and which named sections it holds, so
  existing references by section name still resolve. No rule changed.
- **`bin/cli.js`** (`package.json` `0.4.0` → `0.5.0`) — `init` and
  `update` now install a Guild's annex directory (`guilds/<id>/`)
  alongside its core file; `update` replaces the directory wholesale so
  annexes removed upstream don't linger in the Quest.

## [0.1.15] - 2026-12-01

### Changed
- **AI/Agents Guild** (`0.1.10` → `0.1.11`) — added "Size limits for
  agent-read markdown": a hard maximum line count for every markdown
  file agents read (spec 400, Guild core 250, Guild annex 200, agent
  template 120, skill 200, ADR 80, active changelog 300, active
  `guild-proposals.md`/`process-gaps.md` 200 each,
  `docs/integration-contract.md` 200, `docs/feature-backlog.md` and
  `docs/codemap.md` 150 each), a 100-character line-width limit, and
  how to get back under a limit without dropping rules. Enforced by
  `guildhall check` (blocking, not advisory). Most current files exceed
  these limits; later steps of the same change bring them back under.
- **`bin/cli.js`** (`package.json` `0.3.0` → `0.4.0`) — new
  `guildhall check [dir]` command: finds every markdown file in `dir`
  (skipping `.git` and `node_modules`) whose path matches a row of the
  size-limit table, reports files over their line limit or with lines
  over 100 characters (counted in code points, so accented text isn't
  over-counted), and exits 1 if any fail. The same path table covers
  guildhall itself (`templates/claude/...`) and an installed Quest
  (`.claude/...`). Guild annexes are expected at
  `guilds/<id>/<annex>.md`; markdown matching no row (archives,
  READMEs) is not checked.

No agent-template or skill change in this entry, so
`agentTemplatesVersion` is untouched.

## [0.1.14] - 2026-08-30

### Changed
- **Architecture Guild** (`0.1.10` → `0.1.11`) — added "External
  dependencies — mocking and the integration contract": when a Quest
  depends on another application or service that doesn't exist yet
  (any direction — a frontend needing a backend, an API needing another
  API, a CLI needing a service), Loremaster decides the mocking strategy
  at `/quest-embark`, the same authority split "Persistence decisions"
  already uses for the Data Guild. Default strategy is static fixtures
  at `mocks/` (Quest root) behind a thin `/lib` data-access wrapper that
  switches to a real network call once the dependency's base URL is
  configured — not a network-interception library, which is a
  stated-reason deviation from the default, same pattern as "Default
  stack." Introduces `docs/integration-contract.md`: a skeleton written
  by Loremaster at `/quest-embark`, filled in incrementally by Artificer
  per feature at `/quest-forge` (one entry per operation the feature
  needs from the dependency, written from the same shape as that
  feature's fixture data, kept in sync by Warden's per-feature check),
  and deliberately formatted to double as a ready-made "idea" input for
  a future `/quest-embark` on the dependency itself. Updated "Out of
  scope" 's "API contract conventions" bullet to note the new rule only
  narrows the cross-Quest-dependency case, not this Quest's own exposed
  API shape.
- **AI/Agents Guild** (`0.1.9` → `0.1.10`) — "Standard agent output
  locations" gained rows for `docs/integration-contract.md` (Loremaster,
  skeleton) and `mocks/` plus incremental contract entries (Artificer,
  scaffold + per-feature) — both conditional on Herald having flagged an
  external dependency. "Agent roles and decision authority" 's Architect
  row now names the mocking-strategy decision explicitly, with the same
  deviation-flagging treatment as the default stack.
- **Product/Ideation Guild** (`0.1.10` → `0.1.11`) — "Vision Mode
  intake," point 5 ("Known constraints"), now explicitly asks whether
  this Quest depends on another, not-yet-built application or service —
  the input the Architecture Guild's new rule needs from Herald before
  Loremaster can apply it.
- **Documentation Guild** (`0.1.11` → `0.1.12`) — "README format,"
  "Getting started," now notes when a Quest depends on another
  not-yet-built application, pointing at `mocks/` and
  `docs/integration-contract.md` instead of restating them.

No agent-template or skill change in this entry — Loremaster and
Artificer already read the Architecture Guild in full before acting
(same as how they already pick up "Persistence decisions" without
`/quest-embark`'s `SKILL.md` needing to call it out specifically), so
`agentTemplatesVersion` (`templates/manifest.json`) is untouched at
`0.1.3`, and so is `package.json`.

Evidence: developer feedback that a Quest depending on another, not-yet-
built application had no standard way to stay independently testable in
the meantime, and no standard way to hand that dependency's requirements
to whoever builds it next, 2026-08-30.

## [0.1.13] - 2026-08-30

### Changed
- **AI/Agents Guild** (`0.1.8` → `0.1.9`) — added "Per-agent Checkpoints
  — a human approval after every step, in every skill": a Checkpoint now
  follows every named agent's completed work in all three Quest-phase
  skills, with no exceptions — every agent handoff (including
  Herald → Loremaster and Loremaster → Artificer inside `/quest-embark`,
  which previously ran straight through to one combined Checkpoint), the
  `/quest-forge` fix-retry cycle after a flagged Warden review (a
  Checkpoint after each pass through Artificer/Sentinel/Warden, not an
  unattended loop), and the last agent in each skill (which previously
  ended the skill's turn without a dedicated approval of its own — a
  phase/feature/deploy's `status` now only reaches `done` once that last
  Checkpoint is actually approved). Retires the old combined Quest Brief
  + architecture Checkpoint at the end of `/quest-embark` in favor of two
  separate ones (after Herald, after Loremaster); `/quest-ship`'s
  pre-deploy scope Checkpoint is unchanged and now sits alongside two new
  ones, after Quartermaster and after Scribe. Reworked "Orchestration
  model" 's per-skill bullets and its Checkpoint-count paragraph to point
  at the new rule instead of describing "two kinds of point." Reworked
  "`.quest-progress.json` — schema for the three-phase model"
  (`version` `"2.0"` → `"3.0"`): `foundation`, every `features[]` entry,
  and every `deploys[]` entry now carry a `steps` object tracking each
  involved agent's own `status`/`checkpoint` individually; a phase's or
  feature's overall `status` only reaches `done` once every one of its
  `steps` entries does, and a fix-retry cycle overwrites the previous
  pass's recorded state rather than accumulating a per-attempt history.
  See `guilds/ai-agents.md`.
- **`templates/claude/skills/quest-embark/SKILL.md`,
  `quest-forge/SKILL.md`, `quest-ship/SKILL.md`**
  (`agentTemplatesVersion` `0.1.2` → `0.1.3`) — all three rewritten to
  insert an explicit Checkpoint after every agent they orchestrate
  (`quest-embark`: after Herald, after Loremaster, after Artificer;
  `quest-forge`: after Herald, after Artificer, after Sentinel, after
  Warden, including every pass through the fix-retry cycle;
  `quest-ship`: after Quartermaster, after Scribe, alongside the
  unchanged pre-deploy scope Checkpoint). "Resuming" logic in all three
  now locates the first `steps.<agent>` entry that isn't `{ "status":
  "done", "checkpoint": "approved" }` and resumes exactly there, instead
  of the old single-phase-level `checkpoint` field check.
- **`guilds/product-ideation.md`** — small precision fix, cross-guild-
  synchronized with the above (folded into the existing `0.1.10`
  changelog entry rather than a new version bump): two enforcement notes
  in "Vision Mode intake" and "Herald's authority" that said "checkable
  at `/quest-embark`'s Checkpoint" now say "checkable at Herald's own
  Checkpoint," since the combined Checkpoint they originally referenced
  no longer exists.

Evidence: developer feedback that agent reports were getting lost in a
large conversation because the next agent had already started acting on
one before a human had a real chance to read it, 2026-08-30.

## [0.1.12] - 2026-08-30

### Changed
- **Product/Ideation Guild** (`0.1.9` → `0.1.10`) — added "Vision Mode
  intake — a fixed round of questions before drafting": `/quest-embark`'s
  Herald no longer infers the Quest Brief's content by default and asks
  only when something is genuinely ambiguous. It now always asks the
  developer a fixed, six-point round (problem/audience, type, v1
  boundaries, definition of done, known constraints, explicit non-goals)
  as a single short numbered list before writing `docs/quest-brief.md` or
  `docs/feature-backlog.md`, every time, regardless of how complete the
  original idea looks. "Herald's authority: what it infers versus what it
  asks" was reworked so its ambiguity-triggered "asks the developer first"
  model now scopes to **Feature Brief Mode only** (`/quest-forge`, which
  is unchanged); "`type` as a default to confirm" and "When an idea (or a
  feature) is too vague to become a brief yet" were updated to reference
  the new round for Vision Mode instead of a single clarifying question.
  See `guilds/product-ideation.md`.
- **`templates/claude/skills/quest-embark/SKILL.md`**
  (`agentTemplatesVersion` `0.1.1` → `0.1.2`) — Herald's delegation brief
  now explicitly instructs the subagent to run the Guild's new Vision Mode
  intake round and end the turn waiting for the developer's answers before
  drafting anything, the same "brief the subagent with current-model
  terms at delegation time" pattern this skill already uses to work around
  `herald.md` not yet being rewritten for the three-phase model (its own
  text still says "never a full intake form," which this delegation brief
  now overrides for Vision Mode specifically). "How the Checkpoint
  actually 'pauses'" and "Resuming" were both updated to cover this
  turn-ending wait as the same no-special-mechanism pattern used
  elsewhere in this skill, one step earlier than the Checkpoint itself.

Evidence: developer feedback that Herald's agents in `/quest-embark` were
deciding too much unilaterally and the resulting Quest Brief sometimes
didn't reflect what was actually wanted, 2026-08-30.

## [agentTemplatesVersion 0.1.1 / cli 0.3.0] - 2026-08-26
This entry doesn't bump `guildhallVersion` (`guilds/manifest.json` stays
at `0.1.11`, unchanged) — it's the first entry in this file that's
purely an agent-template / CLI-mechanism change, logged here anyway per
explicit instruction even though this file's own header above says such
changes are "tracked independently." No dedicated agent-template
changelog exists yet to track them instead.

### Changed
- **`bin/cli.js`** (`package.json` `0.2.0` → `0.3.0`) — `cmdInit` now
  also scaffolds `docs/feature-backlog.md` and `docs/features/README.md`
  the same way it already scaffolds `guild-proposals.md` and
  `process-gaps.md`: written once at `init`, never overwritten by
  `update`, since both become living Quest documents the moment Herald
  starts writing to them (Product/Ideation Guild, "Feature backlog
  format" and "Feature Brief format"). The stale comment describing
  `quest-flow` as "the orchestrator" copied unconditionally is replaced
  with one describing the three Quest-phase skills
  (`quest-embark`/`quest-forge`/`quest-ship`) that already replaced it
  — the actual copy logic (`copyDirRecursive` over
  `templates/claude/skills/`) needed no functional change, since it was
  already generic over whatever skill directories exist rather than
  hardcoding `quest-flow` by name. The `init`/`update` help text is
  updated to match. Verified with a scratch `init` + `update` run: the
  three new skills install and re-sync correctly, and a developer-added
  line in `docs/feature-backlog.md` survives `update` untouched.
- **`templates/manifest.json`** (`agentTemplatesVersion` `0.1.0` →
  `0.1.1`) — bumped for the skill-set change above (`quest-flow`
  retired, `quest-embark`/`quest-forge`/`quest-ship` are what `init`/
  `update` now install), per this repository's convention that
  `agentTemplatesVersion` moves independently of `guildhallVersion` and
  only when an agent template or skill actually changes.

Evidence: process change following calculator-quest retrospective,
2026-08-25 — replaces `/quest-flow` with `/quest-embark`,
`/quest-forge`, `/quest-ship`.

## [0.1.11] - 2026-08-26

### Changed
- **Documentation Guild** — added "Incremental updates — Scribe's
  cadence at `/quest-ship`": since `/quest-ship` is repeatable and
  on-demand (AI/Agents Guild's three-phase orchestration model — see the
  `[0.1.8]` entry above and `guilds/ai-agents.md`), Scribe no longer
  produces one final documentation pass at a single step. Each
  `/quest-ship` run now scopes its README (and other governed docs)
  update to only the features that run's `.quest-progress.json`
  `deploys` entry lists in `featuresIncluded`, updates the existing
  document in place rather than rewriting it from scratch, and never
  assumes it's the last such pass the Quest will see. "README format"
  itself is unchanged — only the cadence and scope of updating it are.
  Also replaced stale references to the retired step-numbered flow with
  the corresponding skill names throughout Purpose, "ADR format",
  "Post-incident documentation", and "Code documentation". Evidence:
  process change following calculator-quest retrospective, 2026-08-25.
  See `guilds/documentation.md`.

## [0.1.10] - 2026-08-26

### Changed
- **Architecture Guild** — added "Extensibility over premature
  optimization at `/quest-embark`": since architecture is now designed
  once, before any feature has a Feature Brief (AI/Agents Guild's
  three-phase orchestration model — see the `[0.1.8]` entry above and
  `guilds/ai-agents.md`), decisions must favor extensibility over
  optimizing for the few features already known in detail. Concretely:
  data models should not assume a closed set of use cases, rigid
  couplings that only suit the first implemented feature should be
  avoided, and Loremaster must flag in `docs/architecture.md` itself
  when an early decision may need revisiting once a specific backlog
  entry is detailed later. Also replaced stale references to the
  retired step-numbered flow with the corresponding skill names in
  Purpose, "Default stack," "Type checking," and "Persistence
  decisions," and cross-linked "Persistence decisions" to the new rule.
  Evidence: process change following calculator-quest retrospective,
  2026-08-25. See `guilds/architecture.md`.

## [0.1.9] - 2026-08-26

### Changed
- **Product/Ideation Guild** — reworked for the AI/Agents Guild's three-
  phase orchestration model (`/quest-embark`, `/quest-forge <feature>`,
  `/quest-ship` — see the `[0.1.8]` entry below and
  `guilds/ai-agents.md`). Added "Herald's two modes: Vision Mode and
  Feature Brief Mode": Vision Mode (`/quest-embark`, once per Quest)
  produces a deliberately incomplete Quest Brief — vision, `type`,
  general app-level success criteria, no feature-by-feature acceptance
  criteria — plus a loose `docs/feature-backlog.md` (one to two sentences
  per candidate feature, tagged `planned` / `in-progress` / `done`).
  Feature Brief Mode (`/quest-forge <feature>`, repeatable) produces a
  complete, detailed Feature Brief for exactly one feature — full
  acceptance criteria, scope, edge cases — at `docs/features/<slug>.md`,
  whether that feature came from the backlog or was described fresh by
  the developer. Added new "Feature backlog format" and "Feature Brief
  format" rules; updated "Quest Brief format," "Acceptance criteria must
  be verifiable," "Explicit 'out of scope'," "Herald's authority"
  (renamed from "Product agent authority"), and "When an idea (or a
  feature) is too vague" to cover both documents/modes. Made explicit
  that "`type` as a default to confirm" is unchanged by this
  restructuring — `type` stays fixed once by `init` and confirmed only
  inside `/quest-embark`, never re-asked by `/quest-forge`. Evidence:
  process change following calculator-quest retrospective, 2026-08-25.
  See `guilds/product-ideation.md`.

## [0.1.8] - 2026-08-26

### Changed
- **AI/Agents Guild** — reworked "Agent roles and decision authority"
  and "Standard agent output locations" to describe the new three-phase
  orchestration model instead of the retired twelve-step linear flow:
  `/quest-embark` (once per Quest — Herald's Quest Brief and
  `docs/feature-backlog.md`, Loremaster's architecture, a human
  Checkpoint, Artificer's scaffold), `/quest-forge <feature>` (repeatable
  — Herald's per-feature Brief at `docs/features/<slug>.md`, Artificer's
  implementation, Sentinel's tests, Warden's review), and `/quest-ship`
  (repeatable/on-demand — a Checkpoint over everything built since the
  last deploy, Quartermaster's deploy and monitoring, Scribe's
  incremental documentation update). Added a new "Orchestration model —
  three Quest-phase skills" section and a new "`.quest-progress.json` —
  schema for the three-phase model" section (`foundation` / `features` /
  `deploys`, with a worked example), and made explicit that the human
  Checkpoint now recurs at two *kinds* of point — end of `/quest-embark`,
  and every `/quest-ship` run — rather than two fixed one-time steps.
  The three new skills themselves (`templates/claude/skills/quest-embark/`,
  `quest-forge/`, `quest-ship/`) and the retirement of `/quest-flow` are
  out of scope for this change — tracked separately. Evidence: process
  change following calculator-quest retrospective, 2026-08-25. See
  `guilds/ai-agents.md`.

## [0.1.7] - 2026-08-25

### Added
- **AI/Agents Guild**, **`bin/cli.js`**, and the guildhall CLI package
  itself (`package.json` `0.1.0` → `0.2.0`) — a new `process-gaps.md`
  mechanism, distributed to every Quest by `guildhall init` the same way
  `guild-proposals.md` already is. `guild-proposals.md`'s existing
  "Chronicle" only captures a finding when an agent affirmatively
  concludes it generalizes into a candidate Guild rule; it never covered
  the case where an agent identifies something real but concludes acting
  on it or proposing a rule isn't its scope right now — that
  conclusion previously lived only as an implicit note in
  `.quest-progress.json`, if anywhere. The AI/Agents Guild's new
  "Logging a `process-gaps.md` entry" makes logging that conclusion
  mandatory. `guildhall review-proposals` now prints both
  `guild-proposals.md` and `process-gaps.md` from every scanned Quest, in
  separate, clearly labeled sections — the two aren't reviewed the same
  way, since a process gap has no accept/reject rule decision behind it.
  No severity tag (incident vs. note) yet — deliberately left open until
  the mechanism has seen real use. Evidence: calculator-quest, steps 8
  (Warden) and 11 (Quartermaster). See `guilds/ai-agents.md`,
  `bin/cli.js`, and `README.md`.

## [0.1.6] - 2026-08-25

### Fixed
- **Monitoring Guild** — "Metrics" now specifies the actual scaffold-time
  integration behind Vercel Web Analytics and Speed Insights:
  `@vercel/analytics` and `@vercel/speed-insights` installed as
  dependencies, with `<Analytics />` and `<SpeedInsights />` rendered in
  the root layout by Artificer at scaffold (steps 5-6). The prior text
  described this as "one toggle at scaffold time," but no package
  install or code integration actually backed it, so no data reached the
  dashboard. Any one-time manual enablement Vercel itself requires in the
  project dashboard is now explicitly a developer action Artificer
  reports, not performs. Scaffold-default change for future Quests only
  — not applied retroactively. Evidence: calculator-quest, step 11
  (Quartermaster). See `guilds/monitoring.md`.

## [0.1.5] - 2026-08-25

### Fixed
- **Ops/Infra Guild** — added "Framework Preset: vercel.json and step-10
  verification" near "Deploy platform": Vercel auto-detects the
  Framework Preset from whatever's on `main` at the moment the project
  is connected, and a connection made before real Next.js code exists
  silently pins it to `Other` — a platform-configuration failure no
  code-quality CI gate can catch, since it only surfaces at Vercel's own
  deploy step ("No Output Directory named 'public' found"). Fixed going
  forward with a committed `vercel.json` (`{"framework": "nextjs"}`)
  added to the scaffold by default, and backstopped by a new Ops agent
  (Quartermaster) check: a one-time, read-only `vercel project inspect
  <name>` the first time step 10 runs against a Quest with real
  application code already present. Evidence: calculator-quest, step 10
  (Quartermaster). See `guilds/ops-infra.md`.

## [0.1.4] - 2026-08-25

### Added
- **AI/Agents Guild** and **Architecture Guild** (cross-guild
  synchronization, same commit) — the AI/Agents Guild gains a new
  "Standard agent output locations" table mapping every flow agent
  (Herald, Loremaster, Artificer, Sentinel, Warden, Quartermaster,
  Scribe) to its expected output location — `docs/quest-brief.md` for
  Herald, `docs/architecture.md` for Loremaster (newly formalized here),
  the Quest's own source tree for Artificer, co-located test files for
  Sentinel, `README.md`/`/docs/adr/` for Scribe, `/docs/incidents/` for a
  Quartermaster-triggered write-up, and "not yet standardized" for
  Warden's output — an honest gap rather than a guess. This replaces the
  ad hoc `docs/architecture.md`
  convention calculator-quest used at step 3 with no Guild to point at.
  The Architecture Guild's Purpose now cross-references the new
  Loremaster row instead of leaving the Architect's output location
  undefined. Evidence: calculator-quest, step 3 (Loremaster). See
  `guilds/ai-agents.md` and `guilds/architecture.md`.

## [0.1.3] - 2026-08-25

### Fixed
- **Product/Ideation Guild** and **AI/Agents Guild** (cross-guild
  synchronization, same commit) — the Product/Ideation Guild's "Product
  agent authority" now states that a Quest's `type`, already fixed in
  `.guildhall-lock.json` at `init` before the Product agent (Herald) is
  even invoked at step 2, is treated as a default to confirm against the
  received idea rather than decided from scratch: if it matches, the
  agent proceeds; if not, it logs the conflict in the Quest Brief's
  "Open questions / assumptions" for the step 4 human Checkpoint to
  resolve, instead of blocking. The AI/Agents Guild's "Agent roles and
  decision authority" now cross-references that rule from the Product
  agent's entry rather than duplicating it. Evidence: calculator-quest,
  step 2 (Herald). See `guilds/product-ideation.md` and
  `guilds/ai-agents.md`.

## [0.1.2] - 2026-08-25

### Documented
- **UX/Frontend Guild** — "Default token values" now flags that the
  default `border` token (`#3f3f46`) does not clear the 3:1 non-text
  contrast floor "Accessibility baseline (WCAG AA)" requires against
  `background` (`#18181b`) — a known gap (~1.7:1), documented rather than
  fixed by changing the shipped value. A Quest relying on `border` as a
  visible component boundary must verify that color pair independently.
  Evidence: calculator-quest, step 6 (Artificer). See
  `guilds/ux-frontend.md`.

## [0.1.1] - 2026-08-25

### Fixed
- **Testing/QA Guild** — "Default framework" now requires the
  `vite-tsconfig-paths` plugin in `vitest.config.mts` (so the `@/*` alias
  from `tsconfig.json` resolves instead of being silently unresolved) and
  an explicit `afterEach(() => cleanup())`, importing `cleanup` from
  `@testing-library/react`, in `vitest.setup.ts` (so DOM state doesn't
  leak between tests in the same file). Evidence: calculator-quest, step
  7 (Sentinel). See `guilds/testing-qa.md`.

## [0.1.0] - 2026-08-25

Initial versioned baseline: 11 Guilds (core + conditional) plus the
agent-orchestration templates, distributed via the `guildhall` CLI
(`init` / `update` / `review-proposals`).
