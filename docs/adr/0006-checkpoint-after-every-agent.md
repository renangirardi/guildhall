# ADR 0006: A Checkpoint after every agent, in every skill

## Status
Accepted

## Context
Decided 2026-08-30, from real use. Agents in each skill chained
automatically: the next agent was already acting on a report before the
developer had time to read it, and in long conversations the report got
lost in the history. Only two Checkpoints existed: the combined Brief +
architecture one at the end of Herald + Loremaster (`/quest-embark`),
and the pre-deploy scope one (`/quest-ship`). `/quest-forge` had none.

## Decision
Whenever any named agent (Herald, Loremaster, Artificer, Sentinel,
Warden, Quartermaster, Scribe) finishes and reports, in any of the three
skills, the skill presents the report and ends the turn. It doesn't
start the next agent or advance the phase/feature/deploy `status` until
the developer explicitly approves. No exceptions:
- every hand-off, including Herald → Loremaster → Artificer;
- every pass through Warden's correction cycle in `/quest-forge`
  (Artificer fixes → Checkpoint → Sentinel → Checkpoint → Warden →
  Checkpoint);
- the last agent of each skill. The phase only becomes `done` after
  that final Checkpoint.

The `/quest-ship` scope Checkpoint stays as it was. The combined
Brief + architecture Checkpoint is retired and split into one after
Herald and one after Loremaster.

Changes: AI/Agents `0.1.8`→`0.1.9` ("Per-agent Checkpoints";
`.quest-progress.json` schema `"2.0"`→`"3.0"`, with a per-agent `steps`
object holding `status`/`checkpoint`; a correction-cycle pass resets
`steps` instead of accumulating history). All three `SKILL.md` files
rewritten (`agentTemplatesVersion` `0.1.2`→`0.1.3`). `guildhallVersion`
`0.1.13`.

## Consequences
- Nothing an agent produces is acted on unreviewed.
- More turns per phase; the cost is accepted for control.
- A Checkpoint is never inferred from silence or from the developer
  changing the subject.
