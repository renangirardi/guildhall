# Documentation Guild — Changelog

> Annex of `guilds/documentation.md` (see its "Annexes" index). Read when:
> tracing why a rule changed. Not part of the rules; newest first.
> A section cited as "above" or "below" may live in `guilds/documentation.md` or
> another annex; its "Annexes" index says where.

- **0.1.19** (2026-12-22) — Deploy and accessibility rules cover the new
  type `mobile` (ADR 0015).
- **0.1.18** (2026-12-14) — "ADR format": the confirmation line wraps at 100
  characters. From quest-ledger.
- **0.1.17** (2026-12-14) — "ADR format": a later Brief that refines an
  accepted ADR adds a dated note; a new ADR only on reversal. From quest-ledger.
- **0.1.16** (2026-12-14) — "README format": a "What it does" list under the
  title, kept by Scribe at each `/quest-ship`. From storva.
- **0.1.15** (2026-12-04) — "ADR format": the confirmation line of an ADR
  moved from an approved document. From storva's upgrade.
- **0.1.14** (2026-12-02) — "ADR format": an agent-written ADR starts
  `Proposed` and becomes `Accepted`, with a confirmation line, only
  when the developer approves its Checkpoint. From storva.
- **0.1.13** (2026-12-01) — Split into a core file plus annexes in
  `guilds/documentation/`, listed in the core file's new "Annexes" section. No
  rule changed. Evidence: the file was over the 250-line limit.
- **0.1.12** (2026-08-30) — "README format," "Getting started," now
  notes when this Quest depends on another not-yet-built application,
  pointing at `mocks/` and `docs/integration-contract.md` rather than
  restating them — cross-guild synchronization with the Architecture
  Guild's new "External dependencies — mocking and the integration
  contract" (`0.1.11`). Evidence: developer feedback that Quests
  depending on another unbuilt application had no standard way to
  surface that to a developer running the Quest for the first time,
  2026-08-30.
- **0.1.11** (2026-08-26) — Added "Incremental updates — Scribe's cadence
  at `/quest-ship`": since `/quest-ship` is repeatable and on-demand
  (AI/Agents Guild's three-phase orchestration model —
  `/quest-embark`, `/quest-forge <feature>`, `/quest-ship`), Scribe no
  longer produces one final documentation pass at a single step. Each
  `/quest-ship` run now scopes its README (and other governed docs)
  update to only the features that run's `.quest-progress.json` `deploys`
  entry lists in `featuresIncluded`, updates the existing document in
  place rather than rewriting it from scratch, and never assumes it's the
  last such pass the Quest will see. "README format" itself — the
  required sections, their order, and their content — is unchanged; only
  the cadence and scope of updating it are. Also replaced stale
  references to the retired step-numbered flow with the corresponding
  skill names throughout Purpose, "ADR format," "Post-incident
  documentation," and "Code documentation." Evidence: process change
  following calculator-quest retrospective, 2026-08-25.
