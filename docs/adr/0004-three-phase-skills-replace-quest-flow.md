# ADR 0004: Three phase skills replace the linear `/quest-flow`

## Status
Accepted

## Context
Decided 2026-08-25/26, after the `calculator-quest` retrospective
(ADR 0003). `/quest-flow` could only run a Quest end to end, in one
sequence. There was no way to ask for "just this new feature" without
re-running, or manually reinterpreting, the whole flow.

## Decision
Replace the single linear flow with three skills invoked separately:
- `/quest-embark` (old steps 1-5) — once per Quest. Herald writes a
  deliberately incomplete Quest Brief plus `docs/feature-backlog.md`;
  Loremaster designs the architecture, favoring extensibility; Artificer
  runs the scaffold.
- `/quest-forge <feature>` (old steps 6-8) — once per feature,
  repeatable. Herald writes a Feature Brief in `docs/features/<slug>.md`;
  Artificer implements, Sentinel tests, Warden reviews.
- `/quest-ship` (old steps 9-12) — on demand. Scope Checkpoint, deploy,
  monitoring, then an incremental documentation update by Scribe; there
  is no single "final documentation" pass any more.

`/quest-flow` is removed outright, not left as a stub. Git keeps the
history. Guilds updated, each with its own bump:
- AI/Agents `0.1.7`→`0.1.8` — "Orchestration model", the three-section
  `.quest-progress.json` schema (`foundation` / `features` / `deploys`).
- Product/Ideation `0.1.8`→`0.1.9` — "Herald's two modes: Vision Mode
  and Feature Brief Mode", backlog and Feature Brief formats.
- Architecture `0.1.9`→`0.1.10` — "Extensibility over premature
  optimization at `/quest-embark`".
- Documentation `0.1.10`→`0.1.11` — "Incremental updates — Scribe's
  cadence at `/quest-ship`".

CLI: `init` also writes `docs/feature-backlog.md` and
`docs/features/README.md`; `agentTemplatesVersion` `0.1.0`→`0.1.1`;
`package.json` `0.2.0`→`0.3.0`.

## Consequences
- Granular control: one feature at a time, deploy whenever something is
  ready.
- Known gap left open: the seven agent templates still describe the old
  12-step flow. Each `SKILL.md` works around it by briefing the subagent
  on its mode at delegation time. Closing it is part of ADR 0008's
  change cycle.
