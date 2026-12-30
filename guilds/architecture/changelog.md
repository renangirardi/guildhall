# Architecture Guild — Changelog

> Annex of `guilds/architecture.md` (see its "Annexes" index). Read when:
> tracing why a rule changed. Not part of the rules; newest first.
> A section cited as "above" or "below" may live in `guilds/architecture.md` or
> another annex; its "Annexes" index says where.

- **0.1.24** (2026-12-30) — `codemap.md`: the project is called Guildhall;
  no rule changed (ADR 0016).
- **0.1.23** (2026-12-22) — Principles only (ADR 0015): the Next.js stack,
  its folder names, "Client vs Server Components" and annex
  `offline-pwa.md` moved to the stack profile (`guilds/stack/`). "Folder
  structure" now defines roles. New annex `stack-profile.md`.
- **0.1.22** (2026-12-14) — `codemap.md`: every row within 100 characters.
  From quest-ledger.
- **0.1.21** (2026-12-14) — `external-dependencies.md`: the integration
  contract splits into `docs/integration-contract/<operation>.md` at its
  size limit. From quest-ledger.
- **0.1.20** (2026-12-14) — "Client vs Server Components": a client
  library's size budget counts one copy per route chunk. From storva.
- **0.1.19** (2026-12-03) — `codemap.md`: "Features" section for flat
  folders over 20 files; `docs/architecture.md` capped at 300 lines. From
  storva's upgrade.
- **0.1.18** (2026-12-03) — "Folder structure": optional `/hooks`; adapter
  sub-folders of `/lib` allowed. From storva.
- **0.1.17** (2026-12-03) — "Folder structure" names the optional
  `/testing` folder (Testing/QA; cross-guild sync).
- **0.1.16** (2026-12-03) — New annex `offline-pwa.md`: service worker,
  offline navigation and the offline check. From storva.
- **0.1.15** (2026-12-01) — "External dependencies": each contract entry
  gets a contract test (Ops/Infra "Regression gates"; cross-guild sync).
- **0.1.14** (2026-12-01) — "Separation of concerns" enforcement now
  points to the Code Style Guild's blocking `lib-stays-pure`
  dependency-cruiser rule (was: flagged for agent review only).
- **0.1.13** (2026-12-01) — Added "Codebase map and module granularity":
  every Quest keeps `docs/codemap.md` (format in new annex `codemap.md`);
  Loremaster writes it, Artificer keeps it current, Warden fails a stale
  one; modules have one responsibility. Evidence: ADR 0008.
- **0.1.12** (2026-12-01) — Split into a core file plus annexes in
  `guilds/architecture/`, listed in the core file's new "Annexes" section. No
  rule changed. Evidence: the file was over the 250-line limit.
- **0.1.11** (2026-08-30) — Added "External dependencies — mocking and
  the integration contract": when a Quest depends on another
  application or service that doesn't exist yet (any direction — a
  frontend needing a backend, an API needing another API, a CLI needing
  a service), Loremaster decides the mocking strategy at `/quest-embark`
  the same way it already decides persistence. Default strategy is
  static fixtures at `mocks/` behind a thin `/lib` data-access wrapper,
  not a network-interception library — a stated-reason deviation, same
  pattern as "Default stack." Introduces `docs/integration-contract.md`,
  written incrementally (a skeleton at `/quest-embark`, filled in per
  feature at `/quest-forge` by Artificer, kept in sync with `mocks/` and
  checked by Warden) and deliberately formatted to double as a ready
  input for a future `/quest-embark` on the dependency itself. Updated
  "Out of scope" 's "API contract conventions" bullet to note this new
  rule narrows it only for the cross-Quest-dependency case, not this
  Quest's own exposed API shape. Evidence: developer feedback that
  Quests depending on another unbuilt application had no standard way to
  stay independently testable, and no standard way to hand the
  dependency's requirements to whoever builds it next, 2026-08-30.
- **0.1.10** (2026-08-26) — Added "Extensibility over premature
  optimization at `/quest-embark`": architecture is now designed once,
  before any feature has a Feature Brief (AI/Agents Guild's
  three-phase orchestration model — `/quest-embark`, `/quest-forge
  <feature>`, `/quest-ship`), so decisions must favor extensibility
  over optimizing for the handful of features already known in detail
  at that point. Concretely: data models should not assume a closed
  set of use cases, rigid couplings that only suit the first
  implemented feature should be avoided, and Loremaster must flag in
  `docs/architecture.md` itself when an early decision may need
  revisiting once a specific backlog entry is detailed later. Also
  replaced stale references to the retired step-numbered flow
  ("development flow step 3," "the Checkpoint (step 4)") in Purpose,
  "Default stack," "Type checking," and "Persistence decisions" with
  the corresponding skill names, and cross-linked "Persistence
  decisions" to the new rule. Evidence: process change following
  calculator-quest retrospective, 2026-08-25.
- **0.1.4** (2026-08-25) — Purpose now cross-references the AI/Agents
  Guild's new "Standard agent output locations" (Loremaster row) for
  where the Architect's design output is saved, instead of leaving the
  location undefined. Evidence: calculator-quest, step 3 (Loremaster).
  Tracked under the shared `guilds/manifest.json` version — see the root
  `CHANGELOG.md` and the README's "Adding or editing a guild" section for
  the versioning convention.
