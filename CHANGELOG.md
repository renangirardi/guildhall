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

Older entries (`0.1.17` and earlier): `CHANGELOG-archive.md`.
