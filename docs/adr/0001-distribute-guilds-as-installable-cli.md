# ADR 0001: Distribute Guilds as an installable CLI

## Status
Accepted

## Context
Decided 2026-08-24. Guild improvements had to reach several Quests, and
there was no history of how the standards evolved. Two alternatives were
considered: a shared folder of files copied by hand, and a single
monorepo holding every Quest. Neither syncs improvements to existing
Quests in a controlled way, and neither gives a real changelog.

## Decision
Guilds live in one central repository, `guildhall`, packaged as a CLI
(`bin/cli.js`, no external dependencies):
- `init` copies the core Guilds plus the conditional Guilds matching the
  Quest `type`, the applicable agent templates (`.claude/agents/`), the
  three phase skills (`.claude/skills/`, copied as whole directories,
  with no skill name hardcoded in the CLI) and the agent applicability
  manifest (`.claude/quest-manifest.json`). It also writes the living
  per-Quest files once: `guild-proposals.md`, `process-gaps.md`,
  `docs/feature-backlog.md`, `docs/features/README.md`.
- `update` re-copies Guilds and agent templates, each checked
  independently; it never overwrites the living per-Quest files.
- `review-proposals` prints every known Quest's `guild-proposals.md` and
  `process-gaps.md`, in separate sections.

Three independent version numbers:
- `guilds/manifest.json` `version` — Guilds (`guildhallVersion` in a
  Quest's `.guildhall-lock.json`).
- `templates/manifest.json` `version` — agent templates and skills
  (`agentTemplatesVersion` in the lock).
- `package.json` `version` — the CLI mechanism itself (first bumped
  `0.1.0` → `0.2.0` on 2026-08-25 when `process-gaps.md` was added).

The lock lives at the Quest root, not inside `guilds/`, because it
covers more than Guilds.

## Consequences
- A Quest stays pinned to the versions it installed until `update` runs;
  Guild changes never reach a Quest silently.
- Every Guild change needs a version bump and a `CHANGELOG.md` entry.
- A change to one version line (e.g. agent templates) doesn't force an
  update of the other.
- Validated in real use on `calculator-quest` (ADR 0003) and with
  scratch-directory `init`/`update` runs after each CLI change.
