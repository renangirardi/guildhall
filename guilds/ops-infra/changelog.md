# Ops/Infra Guild — Changelog

> Annex of `guilds/ops-infra.md` (see its "Annexes" index). Read when:
> tracing why a rule changed. Not part of the rules; newest first.
> A section cited as "above" or "below" may live in `guilds/ops-infra.md` or
> another annex; its "Annexes" index says where.

- **0.1.18** (2026-12-22) — Principles only (ADR 0015): Vercel, the CI
  commands, annex `vercel-preset.md` and the Lighthouse and Vercel cases
  of `pipeline-cases.md` moved to the stack profile
  (`guilds/stack/ship.md`). Step numbers are unchanged. Applies to
  `mobile`; a release that can't be rolled back is the developer's.
- **0.1.17** (2026-12-21) — "Environment strategy": `/quest-ship` also
  publishes app changes that are not features (Dependabot, fixes).
- **0.1.16** (2026-12-21) — Quartermaster promotes the verified staged
  deployment (`vercel promote --yes`, CLI login or scoped `VERCEL_TOKEN`;
  the developer promotes when there is no login); `vercel ls
  --environment production` replaces `--prod`. ADR 0014.
- **0.1.15** (2026-12-21) — "Environment strategy": staged production;
  production changes only when the developer promotes at `/quest-ship`.
  `vercel-preset.md`: "Staged production deployments". `pipeline-cases.md`:
  deploy on merge becomes the exception; "Accessibility audit before
  promotion". ADR 0013.
- **0.1.14** (2026-12-20) — `pipeline-cases.md`: "A host that deploys on
  merge" (`/quest-ship` verifies after the fact) and "Accessibility audit
  after a ship" (Lighthouse on production). From storva.
- **0.1.13** (2026-12-14) — `vercel-preset.md`: new "Node major pinned in
  `engines`". From storva.
- **0.1.12** (2026-12-04) — `pipeline-cases.md`: the Lighthouse report
  goes to a folder that is not hidden, with the bypass secret removed;
  new "When branch protection is unavailable". From storva's upgrade.
- **0.1.11** (2026-12-03) — `pipeline-cases.md`: jobs after a skippable
  job, secret scan on PRs, Quests not linked to Vercel, Dependabot commits
  on `main`. Coverage ratchet rounds down. CI-only secrets in
  `.env.example`. From storva's upgrade.
- **0.1.10** (2026-12-03) — New annex `pipeline-cases.md`: Dependabot PRs
  skip PR hygiene, Lighthouse on a Preview, and what replaces the gates
  when committing directly to `main`. From storva.
- **0.1.9** (2026-12-01) — Wording only: references to the retired
  numbered flow ("development flow step N") now name the skill or agent.
- **0.1.8** (2026-12-01) — CI step 4 runs the markdown size check as
  `npx github:renangirardi/guildhall#v<cliVersion> check .`, pinned to
  the version in `.guildhall-lock.json`.
- **0.1.7** (2026-12-01) — Added "Regression gates" (pre-push test
  hook, ratcheting `/lib` coverage, contract tests); CI step 4 adds
  `lint:deps` and `guildhall check`; blocking list updated. Two rationale
  paragraphs moved to annex `rationale.md`. Evidence: ADR 0008.
- **0.1.6** (2026-12-01) — Split into a core file plus annexes in
  `guilds/ops-infra/`, listed in the core file's new "Annexes" section. No
  rule changed. Evidence: the file was over the 250-line limit.
- **0.1.5** (2026-08-25) — Added "Framework Preset: vercel.json and
  step-10 verification": the scaffold now includes a committed
  `vercel.json` (`{"framework": "nextjs"}`) by default so the Framework
  Preset no longer depends on Vercel's auto-detection timing relative to
  when real Next.js code lands in `main`, and the Ops agent
  (Quartermaster) now runs a read-only `vercel project inspect <name>`
  the first time step 10 runs against a Quest with real application
  code already present, to catch a project mis-detected before this fix
  existed. Evidence: calculator-quest, step 10 (Quartermaster). Tracked
  under the shared `guilds/manifest.json` version — see the root
  `CHANGELOG.md` and the README's "Adding or editing a guild" section for
  the versioning convention.
