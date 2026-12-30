# ADR 0016: One name, Guildhall

## Status
Accepted — implemented 2026-12-30 (guildhallVersion 0.1.58,
agentTemplatesVersion 0.1.29).

Requested by the developer in conversation, 2026-12-30.

## Context
The project had two names: "AetherForge" for the methodology as a whole
and "guildhall" for the repository and CLI inside it. In practice
everything a person or a Quest touches says guildhall: the repository,
the command, the lock file, the version fields. "AetherForge" survived
only in a few sentences, and named nothing that Guildhall doesn't.

## Decision
- **Guildhall is the only name**: the project, the methodology and the
  repository. "AetherForge" is retired.
- **`guildhall`, lowercase**, stays for the command, the package and the
  repository's address. Nothing there is renamed, so installed Quests and
  pinned `npx` calls keep working.
- **Records keep the old name.** ADR 0009 is not rewritten; "AetherForge"
  there means Guildhall.

## Alternatives considered
- **Keep both names** — a distinction nobody used, explained in the spec
  only to justify itself.
- **Rename the repository and CLI to AetherForge** — breaks every pinned
  Quest, for the name used least.

## Consequences
- No CLI release: behavior and commands are unchanged, only the
  description in `package.json`.
- Quests get the new wording at their next `guildhall update`.
