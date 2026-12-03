# ADR 0009: Bring existing projects to the current state

## Status
Accepted — upgrade validated on storva (2026-12-03); adoption unproven.

Confirmed by the developer in conversation, 2026-12-03.

## Context
Two cases have no path today: a Quest on an older AetherForge version,
and a project started without AetherForge. Measured 2026-12-03 on a copy
of storva (Guilds 0.1.14) and by reading `bin/cli.js`:

- `update` replaced Guilds, agents and skills correctly; `check` then
  failed on one file only (an ADR of 91 lines).
- `update` does not create missing living files (`docs/codemap.md`),
  remove retired agents or skills, or install agents and Guilds added
  since the Quest's `init`.
- `init` overwrites same-named files in `guilds/` and `.claude/`, and the
  lock, without asking.
- The code breaks the ADR 0008 limits: 14 files over 300 lines (12 of
  them tests) and 30 functions over 50 lines, in 309 files.
- `/quest-embark` assumes no code: its Artificer step would scaffold over
  an existing project.

## Decision
**1. The CLI does the mechanical part, and loses nothing.**
- `update` also: creates missing living files (never edits existing
  ones); selects Guilds and agents by `questType`; removes only agents
  and skills the lock lists as installed, plus a fixed list of retired
  names; does the file repair even when versions match; ends with the
  `check` report, which does not fail the command.
- `init` refuses when a lock exists (it points to `update`), and when it
  would overwrite a file, listing the collisions.

**2. One skill, `/quest-adopt`, does the part that needs judgment.** It
requires a clean git tree and picks its mode from
`.quest-progress.json`:

| Step | Adoption (`foundation` not `done`) | Upgrade (`done`) |
|---|---|---|
| Herald | Brief and backlog from code and README | skipped |
| Loremaster | architecture, codemap, deviations | codemap, deviations |
| Artificer | tooling, CI, hooks, baseline | same |
| Warden | conformance report | same |

Every step ends in a Checkpoint. Herald asks the intake points the code
can't answer. Loremaster documents what exists; for each deviation the
developer chooses: fix, accept (ADR) or put in the backlog. Artificer
never scaffolds over or rewrites source code. Adoption ends with
`foundation` `done`; an upgrade appends to a new `upgrades[]` array. An
old-schema progress file is kept aside and treated as adoption.

Existing behavior goes to the backlog as `done`, without a Feature Brief.
Before a feature changes untested code, Sentinel adds tests that fix its
current behavior.

**3. Existing violations become a baseline; only new ones block.**
- ESLint bulk suppressions and dependency-cruiser's known-violations file
  record them (test files included), committed once at `/quest-adopt`. Entries are only removed
  afterwards. This is the single exception to "never loosened".
- A suppressed file can still grow unseen, so a feature that touches one
  reports its size at the Checkpoint and may not increase it.
- Never baselined: secrets, input validation, `high`/`critical`
  vulnerabilities, failing tests, markdown limits.

## Alternatives considered
- **A mode of `/quest-embark`**: its file is at 184 of 200 lines, and
  mixing "scaffold" with "never scaffold" in one skill is the main risk.
- **Two skills**: they share every step but Herald's.
- **Fix everything first**: a large rewrite with no feature value, and
  the riskiest moment for regressions.
- **Conversion scripts per version**: only one old Quest exists.

## Consequences
- CLI 0.7.0, a fourth skill, an additive progress-file field, and a Code
  Style rule for the baseline.
- Old debt may stay indefinitely; the baseline keeps it visible.
- Validated on storva (upgrade) before any project is adopted; adoption
  stays unproven until a first project uses it.
