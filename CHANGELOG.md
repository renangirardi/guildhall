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
