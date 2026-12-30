# Guild proposals — guildhall

Unlike a Quest's own `guild-proposals/` (which logs candidate rules for
*Quests* built from these Guilds), this folder logs proposals about the
guild mechanism itself — the CLI, the manifest, the cross-guild
synchronization tooling, and the authoring process defined in the
AI/Agents Guild. Storage rules: `guilds/ai-agents/proposals-and-gaps.md`,
"How the two logs are stored"; review flow: master spec, section 6.

An item only belongs here once there's real evidence behind it — a gap
noticed in passing during a guild revision, with no concrete instance
that exposed it, stays a note in that guild's own "Out of scope" section
instead of an entry here. See, for example, the Architecture Guild's
"Real gap" on cli/script default stack: explicitly deferred from this log
until a real cli/script Quest is attempted, not guessed at now.

- One file per entry, `YYYY-MM-DD-short-title.md`, at most 80 lines.
- Add its line under "Open entries" in the same step.
- Resolved entries move to `archive/` and leave the index;
  `archive/legacy.md` holds everything resolved before ADR 0012.

Entry format:

    ## Proposal: <title>

    **Guild**: <affected Guild>
    **Context**: <what prompted it>
    **Proposed rule**: <the rule itself>
    **Evidence**: <Quest and date>
    **Generalization test**: <why it applies to other Quests>
    **Status**: open

## Open entries

Format: `- [Title](file.md) — <Guild> — <Quest, date>`

- [The orchestrator behaves the same in every
  Quest](2026-12-30-orchestrator-asks-for-decisions-as-options.md)
  — AI/Agents Guild — developer request, 2026-12-30
- [Linking the Vercel project is a manual developer
  step](2026-12-30-vercel-project-link-is-a-manual-developer-step.md)
  — Ops/Infra Guild — calculator-quest, 2026-08-25
- [Git hooks should find Node when run from a GUI
  client](2026-12-30-git-hooks-should-find-node-in-gui-clients.md)
  — Code Style Guild — calculator-quest, 2026-08-25
- [Cross-guild sync should also cover a Guild citing
  `docs/spec.md`](2026-08-25-cross-guild-sync-should-also-cover-a-guild-citing.md) — AI/Agents Guild
- [Cross-guild sync check should require a positive
  back-reference](2026-08-24-cross-guild-sync-check-should-require-a-positive.md) — AI/Agents Guild
- [Enforce Quartermaster's rollback gate at the tool level, not by
  instruction](2026-08-24-enforce-quartermaster-s-rollback-gate-at-the-tool.md) — AI/Agents Guild
