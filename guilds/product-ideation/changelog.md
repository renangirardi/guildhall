# Product/Ideation Guild — Changelog

> Annex of `guilds/product-ideation.md` (see its "Annexes" index). Read when:
> tracing why a rule changed. Not part of the rules; newest first.
> A section cited as "above" or "below" may live in `guilds/product-ideation.md` or
> another annex; its "Annexes" index says where.

- **0.1.20** (2026-12-22) — New type `mobile`; the stack is a separate
  choice (ADR 0015).
- **0.1.19** (2026-12-20) — `feature-brief-mode.md`: computed figures are
  defined fully with a worked example; default records state when they are
  written and never return. From storva.
- **0.1.18** (2026-12-14) — `feature-brief-mode.md`: widening criteria list the
  assertions they change; URL parameters state absent/empty/unknown/
  repeated values. `vision-mode.md`: one backlog entry per capability
  that ships alone. From quest-ledger.
- **0.1.17** (2026-12-14) — `feature-brief-mode.md`: examples in acceptance
  criteria must be storable; re-check a backlog entry's size when work
  is deferred into it. From storva.
- **0.1.16** (2026-12-04) — Annex `feature-brief-mode.md`: "Feature
  size: one Artificer pass" — Herald proposes slices before writing a
  Brief that is too large (ADR 0010).
- **0.1.15** (2026-12-03) — "Adopt mode": Vision Mode over existing code,
  for `/quest-adopt` (ADR 0009).
- **0.1.14** (2026-12-03) — New rule "Data and surfaces shared between
  features" (ownership, value ranges, deletion policy). From storva.
- **0.1.13** (2026-12-02) — A Feature Brief has its own Checkpoint (the
  stale "no Checkpoint of its own" line is gone). Feature Brief Mode
  drafts bounded open calls with proposed defaults instead of asking
  first. New rule "Amending an approved Quest Brief from a
  `/quest-forge` Checkpoint" closes that real gap. From storva.
- **0.1.12** (2026-12-01) — Split into a core file (rules for both of
  Herald's modes) plus four annexes in `guilds/product-ideation/`,
  listed in the core file's new "Annexes" section. No rule changed.
  Evidence: the file was 595 lines against the 250-line limit.
- **0.1.11** (2026-08-30) — "Vision Mode intake," point 5 ("Known
  constraints") now explicitly calls out flagging a dependency on
  another, not-yet-built application or service — the input the
  Architecture Guild's new "External dependencies — mocking and the
  integration contract" rule needs from Herald before Loremaster can
  apply it. Cross-guild synchronization with that Guild's `0.1.11`.
  Evidence: developer feedback that Quests depending on another unbuilt
  application had no standard way to surface that dependency early,
  2026-08-30.
- **0.1.10** (2026-08-30) — Added "Vision Mode intake — a fixed round of
  questions before drafting": `/quest-embark`'s Herald no longer defaults
  to inferring the Quest Brief's content and asking only when something
  is genuinely ambiguous. It now always asks a fixed, six-point round
  (problem/audience, type, v1 boundaries, definition of done, known
  constraints, explicit non-goals) before writing `docs/quest-brief.md`,
  every time, regardless of how complete the original idea looks.
  Reworked "Herald's authority: what it infers versus what it asks" to
  scope its ambiguity-triggered "asks the developer first" model to
  Feature Brief Mode only, since Vision Mode's version of that question
  is now the fixed round instead. Updated "`type` as a default to
  confirm" and "When an idea (or a feature) is too vague to become a
  brief yet" to reference the new round instead of a single clarifying
  question for Vision Mode. Feature Brief Mode (`/quest-forge`) is
  unchanged — it keeps the original ambiguity-triggered, one-question
  model. Evidence: developer feedback that Herald's agents in
  `/quest-embark` were deciding too much unilaterally and the resulting
  Quest Brief sometimes didn't reflect what was actually wanted,
  2026-08-30. Two enforcement notes in "Vision Mode intake" and "Herald's
  authority" were re-pointed the same day, cross-guild-synchronized with
  the AI/Agents Guild's new "Per-agent Checkpoints" (`0.1.9`): "checkable
  at `/quest-embark`'s Checkpoint" now reads "checkable at Herald's own
  Checkpoint," since that Guild's rule replaced the single combined
  Brief+architecture Checkpoint this text originally assumed.
- **0.1.9** (2026-08-26) — Reworked this Guild for the AI/Agents Guild's
  new three-phase orchestration model (`/quest-embark`, `/quest-forge
  <feature>`, `/quest-ship`, replacing the retired linear flow — see
  `guilds/ai-agents.md`'s "Orchestration model — three Quest-phase
  skills"). Added "Herald's two modes: Vision Mode and Feature Brief
  Mode": Herald now produces a *deliberately incomplete* Quest Brief plus
  a loose `docs/feature-backlog.md` (one to two sentences per candidate
  feature) when invoked by `/quest-embark` (Vision Mode), and a complete,
  detailed Feature Brief for exactly one feature at
  `docs/features/<slug>.md` — acceptance criteria, scope, edge cases —
  when invoked by `/quest-forge <feature>` (Feature Brief Mode), whether
  that feature came from the backlog or was described fresh. Added
  "Feature backlog format" and "Feature Brief format" as new rules, and
  updated "Quest Brief format," "Acceptance criteria must be verifiable,"
  "Explicit 'out of scope'," "Herald's authority" (renamed from "Product
  agent authority"), and "When an idea (or a feature) is too vague"
  throughout to describe both documents/modes instead of one linear
  Brief. Made explicit, in "`type` as a default to confirm," that its
  rule is unchanged by this restructuring: `type` is still fixed once by
  `init` and confirmed only inside `/quest-embark`, never re-asked by
  `/quest-forge`. Evidence: process change following calculator-quest
  retrospective, 2026-08-25.
- **0.1.3** (2026-08-25) — Added "`type` as a default to confirm, not a
  decision made from scratch" to "Product agent authority": the Product
  agent treats a `type` already fixed in `.guildhall-lock.json` at `init`
  as a default to confirm against the received idea, logging a conflict
  in "Open questions / assumptions" for the step 4 Checkpoint instead of
  blocking. Cross-referenced from the AI/Agents Guild's "Agent roles and
  decision authority" (same commit — cross-guild synchronization).
  Evidence: calculator-quest, step 2 (Herald). Tracked under the shared
  `guilds/manifest.json` version — see the root `CHANGELOG.md` and the
  README's "Adding or editing a guild" section for the versioning
  convention.
