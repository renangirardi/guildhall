# ADR 0008: Hard size limits, a current-state spec, and history in ADRs

## Status
Accepted — implemented 2026-12-01 (guildhallVersion 0.1.25,
agentTemplatesVersion 0.1.7, CLI 0.6.0, tag `v0.6.0`).

## Context
Decided 2026-12-01. The markdown agents read kept growing: `docs/spec.md`
reached 1143 lines, `guilds/ai-agents.md` 680, and a single skill run
could load more than 100 KB of instructions before any code was written.
Most of that growth was history (why a rule changed, which round bumped
which version), repeated across the spec, each Guild's changelog and
`CHANGELOG.md`. The same cycle also has to stop the code of each Quest
from growing into large, tangled modules, and has to protect existing
behavior from regressions.

## Decision
- Every markdown file agents read has a hard line limit plus a
  100-character line-width limit (AI/Agents Guild, "Size limits for
  agent-read markdown"). `guildhall check` fails on any violation, in
  guildhall and in an installed Quest. The limit blocks; it's not an
  advisory.
- `docs/spec.md` describes only the current state. Decision history
  moves to ADRs in `docs/adr/`, using the Documentation Guild's ADR
  format, which this repository already sets for Quests. ADRs 0001-0007
  were written from the old spec's sections 7 and 9 in the same change.
- Guilds split into a core file and annexes read on demand
  (`guilds/<id>/<annex>.md`); resolved entries in growing files move to
  an archive that agents don't read by default.
- Codebase structure is owned by existing agents, not a new one:
  Loremaster writes `docs/codemap.md`, Artificer keeps it current,
  Warden blocks when it's stale, and lint enforces file/function size.
- Regression prevention: eight rules (full suite before the
  `/quest-forge` Checkpoint, baseline at forge start, no silent edits to
  existing tests, a failing test first on bug fixes, impact analysis,
  acceptance criteria kept as permanent tests, hooks/CI/coverage/contract
  tests, escaped regressions logged in `process-gaps.md`).

Full proposals: `guild-proposals.md`, entries dated 2026-12-01.

## Consequences
- What an agent reads stays bounded, and growth forces a split or an
  archive instead of a longer file.
- Section numbers 1-12 of the spec are kept, because Guilds and skills
  cite them. Section 9 becomes the ADR index.
- New decisions are recorded as an ADR plus an update to the affected
  spec section, never as a new history subsection.
