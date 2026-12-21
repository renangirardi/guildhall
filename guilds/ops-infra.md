# Ops/Infra Guild

> Applies to: Quests with a deploy target (web-app, api)
> Not applicable to: CLI and script Quests — there is nothing to deploy;
> those Quests still get lint/test/build checks from the Code Style and
> Testing/QA Guilds directly, without a deploy pipeline around them.
> Status: active

## Purpose
Defines the CI/CD pipeline, deploy platform, environment strategy, and
secrets handling in production. This is where the CI jobs that the Code
Style Guild (lint, format, branch naming, commit format) and Testing/QA
Guild (tests, coverage, regression gates) assume exist are actually
specified — what runs, in what order, on what trigger, and what it means
for a job to block a deploy. Consulted by Artificer when scaffolding
(`/quest-embark`) and by Quartermaster when deploying (`/quest-ship`).

## Rules

### Annexes
Rules needed only in specific situations live in `guilds/ops-infra/`; read
an annex when its trigger applies. A reference to a section of this
Guild by name resolves to the file below.

- **`vercel-preset.md`** — scaffolding or deploying to Vercel. Sections:
  "Framework Preset: vercel.json and first-deploy verification", "Node
  major pinned in `engines`", "Staged production deployments".
- **`pipeline-cases.md`** — scaffolding CI, Dependabot PRs, skipped jobs,
  the secret scan on PRs, Lighthouse on a Preview, no branch protection,
  no Vercel link yet, committing directly to `main`, a host with no
  staged deployments, or the audit before promotion. Sections:
  "Dependabot pull requests", "Jobs after a skippable job", "Secret scan
  on pull requests", "Lighthouse on the Preview deployment", "When branch
  protection is unavailable", "A Quest not linked to Vercel yet",
  "Committing directly to `main`", "A host that deploys on merge",
  "Accessibility audit before promotion".
- **`rationale.md`** — questioning why the pipeline is shaped as it is.
  Sections: "Where the branch-naming and commit-format checks run",
  "Why PR hygiene is a separate tier".
- **`scope-and-maturity.md`** — proposing a change to this Guild.
  Sections: "Out of scope", "Enforcement maturity".
- **`changelog.md`** — this Guild's version history.

### CI/CD pipeline
- CI runs on GitHub Actions (or equivalent), triggered on every push to a
  pull request and on every push to `main`.
- Jobs run in this order, failing fast on the cheapest checks first:
  1. Branch name check — the PR's source branch matches the Code Style
     Guild's `type/short-kebab-description` pattern.
  2. Commit message check — every commit in the PR matches the Code Style
     Guild's Conventional Commits pattern (`commitlint` or equivalent).
  3. Install dependencies (cached).
  4. Lint — `eslint` and `npm run lint:deps` (dependency-cruiser), plus
     the markdown size check (AI/Agents Guild): `npx --yes
     github:renangirardi/guildhall#v<cliVersion> check .`, with
     `<cliVersion>` from `.guildhall-lock.json` (`init`/`update` print
     the exact line). Pinned so CI checks the same rules the Quest has.
  5. Format check — `prettier --check` (Code Style Guild).
  6. Type check — `tsc --noEmit`. This Guild only defines *where* this
     check runs in the pipeline; the rule itself — that types must be
     checked, and how strictly (`strict: true` in `tsconfig.json`) — is
     owned by the Architecture Guild's "Type checking" rule, since type
     strictness is what makes that Guild's own layering guarantees
     enforceable at compile time rather than just a convention.
  7. Unit tests with coverage — `vitest --coverage`, contract tests
     included (Testing/QA Guild; see "Regression gates").
  8. Secret scan — `gitleaks` (Security Guild; annex `pipeline-cases.md`).
  9. Dependency audit — `npm audit` (Security Guild).
  10. Build — `next build` (or equivalent), verifying the production
      build actually succeeds.
  11. Accessibility audit (web-app Quests only) — Lighthouse CI against
      the PR's Vercel Preview deployment URL (see "Environment
      strategy"), failing if the Accessibility category score drops
      below the UX/Frontend Guild's threshold. This Guild only defines
      *where* this check runs and that it's blocking; the rule itself —
      the threshold, and that only the Accessibility category is gated
      on — is owned by the UX/Frontend Guild's "Accessibility baseline
      (WCAG AA)" rule, the same ownership split the Architecture Guild's
      "Type checking" rule already established with this Guild.
- Step 11 differs from 1-10 in one way worth naming: it depends on the
  Vercel Preview deployment actually existing first, since Lighthouse
  audits a live URL rather than the code directly — so it runs after the
  Preview deployment completes, not in parallel with the dependency-
  installed jobs above. It does not apply to `api` Quests within this
  Guild's own applicability (there is no page for Lighthouse to audit).
- Steps 1-2 need no dependency install at all — they check git/PR
  metadata (the branch name, the commit messages), not the code itself —
  so they run first, ahead of even "Install dependencies." Steps 4-9 may
  run as parallel jobs once dependencies are installed, since none of
  them depend on each other; Build (10) only runs after all of them pass.
- Branch-name and commit-format checks run both as local hooks (fast
  feedback) and as CI steps 1-2 (the gate) — why: annex `rationale.md`.
  Dependabot's PRs skip 1-2: annex `pipeline-cases.md`.
> Enforcement: automated — the full sequence runs as CI jobs on every push
> and PR; a failure in any job fails the pipeline.

### Regression gates
The automated half of the Testing/QA Guild's "Regression prevention";
the skills enforce the rest at each Checkpoint.
- **Pre-push hook** — `husky` runs the full test suite before every
  push, installed at scaffold next to the `commit-msg` hook. Fast
  feedback only: like that hook it can be skipped, so CI step 7 stays
  the gate.
- **`/lib` coverage never drops** — `vitest.config.mts` sets
  `coverage.thresholds.autoUpdate` to `(n) => Math.floor(n)`, so each run
  that raises `/lib` coverage past a whole point rewrites its thresholds
  upward (whole points leave room between Node versions; the UI layer has
  none to ratchet, per the Testing/QA Guild) and that change is committed
  with the feature. CI fails when coverage falls below the committed
  numbers; lowering them by hand needs a justification at the
  Checkpoint, same as editing an existing test.
- **Contract tests** — when `docs/integration-contract.md` exists, each
  contract entry has a test (written by Sentinel, run in CI step 7)
  that validates its `mocks/` fixture against the type or schema the
  code consumes, so mock, contract and code can't drift apart
  (Architecture Guild, "External dependencies").
> Enforcement: automated — CI steps 4 and 7, both deploy-safety blocking.
> Evidence: guildhall, 2026-12-01 — no regression gates existed;
> developer decision (ADR 0008).

### Deploy platform
- Vercel is the standard deploy platform for web-app and api Quests
  (validated in the MVP), connected directly to the Quest's GitHub repo.
- Required configuration per Quest, done at scaffold time:
  - Framework preset pinned explicitly via a committed `vercel.json` —
    see "Framework Preset: vercel.json and first-deploy verification" below
    for why this isn't left to Vercel's auto-detection.
  - Production environment variables entered in the Vercel project
    dashboard (see "Environment variables and secrets in production").
  - Build command and output directory left at Next.js defaults unless
    the Quest Brief explicitly requires an override.
> Enforcement: automated (custom) — a scaffold-time script checks the
> Vercel project exists and is linked to the repo; the environment
> variable content itself is agent-reviewed.

### Environment variables and secrets in production
- The Security Guild bans committing any `.env*` file. In production,
  that same value never comes from a file — it is entered directly as an
  environment variable in the Vercel project dashboard (or via
  `vercel env add`), scoped to the correct environment (Production /
  Preview / Development).
- Every Quest keeps a committed `.env.example` listing variable *names*
  only (no real values) — the contract for what must be configured in
  Vercel. It must be updated in the same PR that introduces a new
  variable. A secret only CI reads (a GitHub repository secret) is listed
  too, commented out, in a section of its own that says so.
- If a secret is ever caught by the `gitleaks` CI job (or otherwise
  leaked), the fix is to rotate it in Vercel and redeploy — removing it
  from git history alone does not resolve the leak, since the exposed
  value is already compromised.
> Enforcement: automated (custom) for `.env.example` staying in sync
> (a script can diff its keys against `process.env` references in code);
> agent-reviewed for whether a given variable belongs in Production,
> Preview, or both.

### Environment strategy
- **Staged production** — every merge to `main` builds a production
  deployment, with production variables and its own URL, that is not
  live yet. Setup: annex `vercel-preset.md` (ADR 0013).
- **Production** — changes only at `/quest-ship`: Quartermaster verifies
  the staged deployment and promotes it (ADR 0014), for new features or
  any other app change (Dependabot, fixes). A host with no staged
  deployments: annex `pipeline-cases.md`.
- **Preview** — every pull request gets an automatic preview deployment
  via Vercel's GitHub integration, with its own URL, at no extra
  configuration. This is the artifact used for the pre-deploy Checkpoint
  (`/quest-ship`'s scope Checkpoint) — review the actual preview URL, not just the
  diff.
- No persistent staging branch or environment: previews and the staged
  deployment cover that need (see "Out of scope").
> Enforcement: automated — Vercel provisions preview deployments
> automatically per PR; no manual setup required.

### What blocks a deploy
- **Blocking — deploy safety** (must pass before merge to `main`, whose
  staged deployment `/quest-ship` promotes; each item says whether the
  code that would ship is correct and safe):
  - Lint errors
  - Prettier check failures
  - Type errors (`tsc`)
  - Failing unit tests
  - `/lib` coverage below the Testing/QA Guild's 80% threshold, or below
    the ratcheted threshold committed in `vitest.config.mts`
  - A dependency-cruiser violation, or a markdown file over its size
    limit (`guildhall check`)
  - Any secret detected by `gitleaks`
  - Build failure
  - `npm audit` reporting a `high` or `critical` severity vulnerability
  - Migration failure (`prisma migrate deploy`) — defined by the Data
    Guild, which owns the migration job itself; listed here so this
    Guild's blocking list stays complete on its own
  - Lighthouse CI Accessibility score below threshold (web-app Quests
    only) — defined by the UX/Frontend Guild, which owns the threshold
    itself; listed here for the same reason as the migration item above
- **Blocking — PR hygiene** (required via the same branch-protection rule
  before merge, but kept in a separate tier on purpose):
  - Branch name not matching the Code Style Guild's pattern
  - A commit in the PR not matching Conventional Commits
  - Why a separate tier: annex `rationale.md`.
- **Warning only** (surfaced, does not block):
  - `npm audit` findings below `high` severity
  - Coverage changes outside `/lib`, since no blanket threshold applies
    there (Testing/QA Guild)
- Enforced via GitHub branch protection on `main` requiring all blocking
  jobs — both tiers — to pass before merge is allowed. Preview
  deployments for a PR still build even while CI is red — the point of a
  preview is to let a human look at it — but that PR cannot merge until
  it's green. A Quest without PRs: annex `pipeline-cases.md`,
  "Committing directly to `main`"; one where protection is unavailable:
  same annex, "When branch protection is unavailable".
> Enforcement: automated — branch protection rules on `main` require the
> blocking CI jobs listed above, both tiers; manual where protection is
> unavailable.

### Rollback
- Vercel keeps every deployment immutable at its own URL. To roll back a
  bad production deploy, promote the last known-good deployment back to
  Production (Vercel dashboard "Promote to Production" or
  `vercel rollback`) — this takes effect immediately, without waiting on
  a new CI run.
- The Ops agent can detect the problem and recommend a rollback, but
  cannot execute it unilaterally: rolling back production is a
  developer-facing action that requires explicit confirmation before it
  runs, the same way the skills' Checkpoints (spec section 5) gate other
  production-impacting decisions. The agent proposes which
  deployment to promote and why; the developer confirms before it
  happens.
- A promoted rollback can silently reintroduce a dependency
  vulnerability that had already been patched after that older
  deployment — rolling back the code also rolls back its dependency
  versions. Immediately after promotion, re-run `npm audit` and
  `gitleaks` against the now-live (reverted) commit, not just the commit
  that was rolled back *from*.
- A rollback via promotion is a stopgap: a revert commit must still follow
  on `main`, or the next `/quest-ship` promotes the bad code again.
- Promoting old code does not revert the database schema. Whether that's
  safe is the Data Guild's guarantee, not this Guild's: its expand/
  contract migration rule exists specifically so a code rollback never
  lands on a schema it doesn't understand.
> Enforcement: agent-recommended, human-confirmed — the Ops agent
> detects the issue, identifies the target deployment, and proposes the
> rollback; a human must confirm before it executes. The post-rollback
> `npm audit`/`gitleaks` re-check is automated once the rollback is
> confirmed and executed.

## Proposal log
See the master spec, section 6.

## Changelog
See `guilds/ops-infra/changelog.md`.
