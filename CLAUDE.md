# guildhall — instructions for agents working on this repository

This repository *is* the AetherForge standards: Guilds (`guilds/`), agent
and skill templates (`templates/`), and the CLI (`bin/cli.js`). The
master spec is `docs/spec.md` (current state only; decision history is
in `docs/adr/`).

## Before committing
- Run `node bin/cli.js check` — every agent-read markdown file must stay
  within its size limit (`guilds/ai-agents/guild-maintenance.md`).
- All repository artifacts are in English, including ADRs.

## Which procedure applies
- **Guild change** — README, "Adding or editing a guild": bump
  `guilds/manifest.json`, add the Guild's own changelog line and a
  `CHANGELOG.md` entry, keep cross-guild references in sync.
- **Agent or skill change** (`templates/`) — bump `version` in
  `templates/manifest.json` and add a `CHANGELOG.md` entry.
- **CLI change** (`bin/cli.js`, `package.json`) — README, "Releasing a
  new CLI version". A CLI version is not done until its `vX.Y.Z` tag
  exists on the last commit of that version.
- **Decision about how AetherForge works** — new ADR in `docs/adr/`,
  then update the affected section of `docs/spec.md` (spec section 12).

## Limits on what you do
- Create commits and tags locally; never push or move a pushed tag.
  Pushing is the developer's call.
- Don't edit `guild-proposals-archive.md` or `CHANGELOG-archive.md`
  except to move resolved entries into them.
