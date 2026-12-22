# Testing/QA Guild — Changelog

> Annex of `guilds/testing-qa.md` (see its "Annexes" index). Read when:
> tracing why a rule changed. Not part of the rules; newest first.
> A section cited as "above" or "below" may live in `guilds/testing-qa.md` or
> another annex; its "Annexes" index says where.

- **0.1.13** (2026-12-22) — Principles only (ADR 0015): Vitest, Testing
  Library, their setup and commands moved to the stack profile
  (`guilds/stack/test.md`), and tool recipes to its `test-recipes.md`.
- **0.1.12** (2026-12-20) — `regression.md`: every editing agent runs and
  lists every CI-blocking command; test changes authorised by subject,
  checked both ways; an `act` flush is hygiene. From storva.
- **0.1.11** (2026-12-14) — `regression.md`: the agent whose coverage run
  raises the thresholds reports the new numbers. From quest-ledger.
- **0.1.10** (2026-12-14) — `test-techniques.md`: order and tie-break tests,
  user-facing messages, slow fixtures. `regression.md`: Warden runs
  coverage once; differential proof of behaviour-preserving refactors;
  criteria on real private data. From quest-ledger.
- **0.1.9** (2026-12-14) — `regression.md`: run every blocking CI command
  before a Checkpoint; hygiene-only test edits; jsdom virtual-console
  stub. `test-techniques.md`: restore `TZ` without deleting it. From
  storva.
- **0.1.8** (2026-12-04) — Annex `regression.md`: "Running the suite" —
  counts and failures only, coverage as totals and only where reported.
  Replaces the JSON reporter for the baseline.
- **0.1.7** (2026-12-03) — Annex `regression.md`: "Characterizing untested
  code", for adopted projects (ADR 0009).
- **0.1.6** (2026-12-03) — A regression is never accepted as-is (resolves
  a contradiction with `/quest-forge`; developer decision). Hooks with
  logic need a test. From storva.
- **0.1.5** (2026-12-03) — Alias resolution no longer names the plugin;
  axe matchers must work and type-check; shared helpers live in
  `testing/`. New annex `test-techniques.md`; `regression.md` gains
  "Known defects". This changelog moved to an annex. From storva.
- **0.1.4** (2026-12-01) — Wording only: references to the retired
  numbered flow ("development flow step N") now name the skill or agent.
- **0.1.3** (2026-12-01) — "Minimum coverage": 80% is a floor that
  ratchets up; regression gates point to Ops/Infra (cross-guild sync).
- **0.1.2** (2026-12-01) — Added "Regression prevention" (seven rules) and
  annex `regression.md`; Purpose now names the three-phase skills.
  Evidence: ADR 0008.
- **0.1.1** (2026-08-25) — Added the `vite-tsconfig-paths` plugin and the
  explicit `afterEach(() => cleanup())` requirement to "Default
  framework" for web-app Quests. Evidence: calculator-quest, step 7
  (Sentinel). Tracked under the shared `guilds/manifest.json` version —
  see the root `CHANGELOG.md` and the README's "Adding or editing a
  guild" section for the versioning convention.
