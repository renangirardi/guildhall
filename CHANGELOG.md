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

## [0.1.59 / agentTemplatesVersion 0.1.30] - 2026-12-30

The session that runs a skill behaves the same in every Quest (ADR 0017).

### Added
- **AI/Agents Guild** (`0.1.33`) — annex `orchestrator-conduct.md`:
  decisions are asked as options (question tool, else a numbered list);
  every Checkpoint has the same parts in the same order; commits, pushes
  and pull requests only when the developer chooses them.

### Changed
- **`/quest-embark`, `/quest-forge`, `/quest-ship`, `/quest-adopt`**
  (`agentTemplatesVersion` `0.1.29` → `0.1.30`) — read that annex on
  every invocation. `/quest-adopt` may push, on the developer's yes.

## [0.1.58 / agentTemplatesVersion 0.1.29] - 2026-12-30

The project has one name, Guildhall; "AetherForge" is retired (ADR 0016).
No rule, command or path changed.

### Changed
- **AI/Agents** (`0.1.32`) and **Architecture** (`0.1.24`) Guilds — the
  new name in `orchestration.md` and `codemap.md`.
- **`/quest-adopt`** (`agentTemplatesVersion` `0.1.28` → `0.1.29`) — the
  new name in its description.

## [0.1.57 / agentTemplatesVersion 0.1.28 / cli 0.12.0] - 2026-12-22

Guilds hold principles; a stack profile holds the stack (ADR 0015).

### Added
- **Stack profiles** — `stacks/nextjs-vercel/`, installed as
  `guilds/stack/`: `build.md`, `test.md`, `ship.md`, plus files read on a
  trigger. With `custom`, Loremaster writes the Quest's own.
- **Quest type `mobile`** — core Guilds, UX/Frontend, the deploy Guilds
  and Quartermaster; stack `custom` by default.
- **`bin/cli.js`** (`package.json` `0.11.2` → `0.12.0`) — `init --stack`;
  `update` refreshes the profile, never a `custom` one, and gives a lock
  with no stack the default of its type; `check` covers profiles.

### Changed
- **Architecture** (`0.1.23`), **Testing/QA** (`0.1.13`), **Ops/Infra**
  (`0.1.18`), **Monitoring** (`0.1.10`), **UX/Frontend** (`0.1.10`),
  **Data**, **Code Style** and **Security** Guilds — rules of Next.js,
  Vercel, Prisma, Vitest and the browser moved to the profile. Annexes
  `lint-config.md`, `offline-pwa.md` and `vercel-preset.md` moved too.
- **Security Guild** — nothing shipped to the user's device holds a
  secret, in a browser bundle or an app binary.
- **Ops/Infra Guild** — a release that can't be rolled back (an app-store
  submission) is run by the developer, never by an agent.
- **AI/Agents** (`0.1.31`), **Product/Ideation** (`0.1.20`) and
  **Documentation** (`0.1.19`) Guilds — the new type and output location.
- **Agents and skills** (`agentTemplatesVersion` `0.1.27` → `0.1.28`) —
  read the profile: Sentinel `test.md`, Quartermaster `ship.md`, the
  others `build.md`; only "Running the suite" where they just run tests.

## [0.1.56 / agentTemplatesVersion 0.1.27] - 2026-12-21

Since merging no longer deploys, `/quest-ship` also ships app changes
that are not features.

### Fixed
- **`/quest-ship`** (`agentTemplatesVersion` `0.1.26` → `0.1.27`) — "anything
  new?" also counts commits on `main` since the live commit that change
  the app (Dependabot, fixes, config); docs-only, `guilds/` and `.claude/`
  changes still don't trigger a ship. Each `deploys` entry records
  `commit`. Found on storva: a Guildhall update merged after the switch
  left `main` ahead of production with no feature to ship.
- **AI/Agents Guild** (`0.1.29` → `0.1.30`) — schema: `deploys[].commit`,
  empty `featuresIncluded` allowed.
- **Ops/Infra Guild** (`0.1.16` → `0.1.17`) — "Environment strategy" says
  so.

## [0.1.55 / agentTemplatesVersion 0.1.26] - 2026-12-21

Quartermaster promotes the staged deployment (ADR 0014).

### Changed
- **Ops/Infra Guild** (`0.1.15` → `0.1.16`) — production changes when
  Quartermaster promotes the verified staged deployment at `/quest-ship`
  (`vercel promote <url> --yes`), authenticated by the CLI login or a
  scoped `VERCEL_TOKEN`; with no login the developer promotes.
  `vercel ls --environment production` replaces the deprecated `--prod`.
- **AI/Agents Guild** (`0.1.28` → `0.1.29`) — the orchestration model
  and the `/quest-ship` "Next step" example follow.
- **Quartermaster, `/quest-ship`** (`agentTemplatesVersion` `0.1.25` →
  `0.1.26`) — Quartermaster promotes once every check passed and
  confirms production serves the commit; `/quest-ship` no longer waits
  for the developer to promote.

## [0.1.54 / agentTemplatesVersion 0.1.25] - 2026-12-21

Merging to `main` no longer deploys (ADR 0013).

### Changed
- **Ops/Infra Guild** (`0.1.14` → `0.1.15`) — every merge builds a staged
  production deployment; production changes only when the developer
  promotes it at `/quest-ship`. `vercel-preset.md` gains the setting
  and the promotion steps; the Lighthouse audit runs on the staged URL
  and blocks promotion; deploy on merge is now the exception.
- **AI/Agents Guild** (`0.1.27` → `0.1.28`) — the last Checkpoint of every
  skill, and any that needs the developer to act, ends with a "Next
  step" line.
- **Quartermaster, Warden, `/quest-ship`, `/quest-forge`, `/quest-embark`,
  `/quest-adopt`** (`agentTemplatesVersion` `0.1.24` → `0.1.25`) —
  Quartermaster verifies the staged deployment and never promotes;
  `/quest-ship` waits for the promotion before Scribe; every skill ends
  with the "Next step" line.

## [0.1.53 / agentTemplatesVersion 0.1.24] - 2026-12-20

storva proposals, batch D (Ops/Infra).

### Changed
- **Ops/Infra Guild** (`0.1.13` → `0.1.14`) — `pipeline-cases.md`: when
  the host deploys on merge, the PR's CI and Warden's Checkpoint are the
  pre-deploy gate and `/quest-ship` verifies the live commit afterwards;
  after each production deploy Quartermaster runs the Lighthouse
  accessibility audit on production, unless the Quest declares
  Preview-only audits.
- **Quartermaster, `/quest-ship`** (`agentTemplatesVersion` `0.1.23` →
  `0.1.24`) — follow both rules.

## [0.1.52] - 2026-12-20

storva proposals, batch C (Product/Ideation).

### Changed
- **Product/Ideation Guild** (`0.1.18` → `0.1.19`) — a Feature Brief
  that shows a computed figure states its formula, window, exclusions
  and rounding, with a worked example a criterion tests. A Brief that
  ships default records states when they are written, that a deleted
  one never returns, and what an import does with them.

## [0.1.51] - 2026-12-20

storva proposals, batch B (UX/Frontend).

### Changed
- **UX/Frontend Guild** (`0.1.8` → `0.1.9`) — `interaction-patterns.md`
  gains "Icons": decorative icons are `aria-hidden`, an icon-only
  control is named on the control, and an icon library enters through
  one wrapper with named imports. And "Fixed and sticky bars": one size
  constant, reserved page padding with the safe-area inset, matching
  `scroll-padding`, a check at 320 px (WCAG 2.4.11). Two storva proposals
  merged into the second rule.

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
