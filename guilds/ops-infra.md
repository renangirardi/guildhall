# Ops/Infra Guild

> Applies to: Quests with a deploy target (web-app, api, mobile)
> Not applicable to: CLI and script Quests — there is nothing to deploy;
> those Quests still get lint/test/build checks from the Code Style and
> Testing/QA Guilds directly, without a deploy pipeline around them.
> Scope: principles, for any stack. The host, the exact commands and
> their setup are in the Quest's stack profile, `guilds/stack/ship.md`
> (ADR 0015); read the two together.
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

- **`pipeline-cases.md`** — scaffolding CI, Dependabot PRs, skipped jobs,
  the secret scan on PRs, no branch protection, committing directly to
  `main`, or a host with no staged deployments. Sections: "Dependabot
  pull requests", "Jobs after a skippable job", "Secret scan on pull
  requests", "When branch protection is unavailable", "Committing
  directly to `main`", "A host that deploys on merge".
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
  4. Lint — the linter and the module-boundary check, plus the
     markdown size check (AI/Agents Guild): `npx --yes
     github:renangirardi/guildhall#v<cliVersion> check .`, with
     `<cliVersion>` from `.guildhall-lock.json` (`init`/`update` print
     the exact line). Pinned so CI checks the same rules the Quest has.
  5. Format check (Code Style Guild).
  6. Type check. This Guild only defines *where* it runs; that types
     must be checked, and how strictly, is the Architecture Guild's
     "Type checking" rule.
  7. Unit tests with coverage, contract tests included (Testing/QA
     Guild; see "Regression gates").
  8. Secret scan — `gitleaks` (Security Guild; annex `pipeline-cases.md`).
  9. Dependency audit (Security Guild).
  10. Build — verifying the production build actually succeeds.
  11. Accessibility audit, for a stack whose profile defines one —
      against the PR's preview deployment. This Guild only defines
      *where* it runs and that it's blocking; the threshold is the
      UX/Frontend Guild's "Accessibility baseline (WCAG AA)" rule.
- The exact command of each step is in the stack profile.
- Step 11 audits a live deployment rather than the code, so it runs
  after the preview deployment completes, not in parallel with the jobs
  above.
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
- **Pre-push hook** — a git hook runs the full test suite before every
  push, installed at scaffold next to the `commit-msg` hook. Fast
  feedback only: like that hook it can be skipped, so CI step 7 stays
  the gate.
- **`/lib` coverage never drops** — each run that raises `/lib` coverage
  past a whole point rewrites the committed threshold upward (the UI
  layer has none to ratchet, per the Testing/QA Guild), and that change
  is committed with the feature. CI fails when coverage falls below the
  committed numbers; lowering them by hand needs a justification at the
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
- A Quest has one host, named by its stack profile and connected directly
  to its GitHub repo, so every deploy traces back to a commit.
- Host configuration that changes how the app builds is committed to the
  repo, never left to the host's auto-detection.
> Enforcement: automated (custom) — a scaffold-time script runs the
> profile's checks.

### Environment variables and secrets in production
- The Security Guild bans committing any `.env*` file. In production,
  that same value never comes from a file — it is entered directly as an
  environment variable on the host, scoped to the correct environment
  (production, preview or development).
- Every Quest keeps a committed `.env.example` listing variable *names*
  only (no real values) — the contract for what must be configured on
  the host. It must be updated in the same PR that introduces a new
  variable. A secret only CI reads (a GitHub repository secret) is listed
  too, commented out, in a section of its own that says so.
- If a secret is ever caught by the `gitleaks` CI job (or otherwise
  leaked), the fix is to rotate it on the host and redeploy — removing it
  from git history alone does not resolve the leak, since the exposed
  value is already compromised.
> Enforcement: automated (custom) for `.env.example` staying in sync
> (a script can diff its keys against `process.env` references in code);
> agent-reviewed for whether a given variable belongs in Production,
> Preview, or both.

### Environment strategy
- **Staged production** — every merge to `main` builds a production
  deployment, with production variables and its own URL, that is not
  live yet (ADR 0013). Setup: stack profile.
- **Production** — changes only at `/quest-ship`: Quartermaster verifies
  the staged deployment and promotes it (ADR 0014), for new features or
  any other app change (Dependabot, fixes). A host with no staged
  deployments: annex `pipeline-cases.md`.
- **Preview** — every pull request gets an automatic preview deployment
  with its own URL. This is the artifact used for the pre-deploy Checkpoint
  (`/quest-ship`'s scope Checkpoint) — review the actual preview,
  not just the diff.
- No persistent staging branch or environment: previews and the staged
  deployment cover that need (see "Out of scope").
> Enforcement: automated — the host provisions a preview deployment per
> PR.

### What blocks a deploy
- **Blocking — deploy safety** (must pass before merge to `main`, whose
  staged deployment `/quest-ship` promotes; each item says whether the
  code that would ship is correct and safe):
  - Lint errors
  - Format check failures
  - Type errors
  - Failing unit tests
  - `/lib` coverage below the Testing/QA Guild's 80% threshold, or below
    the committed ratcheted threshold
  - A module-boundary violation, or a markdown file over its size
    limit (`guildhall check`)
  - Any secret detected by `gitleaks`
  - Build failure
  - The dependency audit reporting a `high` or `critical` severity vulnerability
  - Migration failure — defined by the Data
    Guild, which owns the migration job itself; listed here so this
    Guild's blocking list stays complete on its own
  - Accessibility audit score below threshold (step 11, where it
    applies) — defined by the UX/Frontend Guild, which owns the threshold
    itself; listed here for the same reason as the migration item above
- **Blocking — PR hygiene** (required via the same branch-protection rule
  before merge, but kept in a separate tier on purpose):
  - Branch name not matching the Code Style Guild's pattern
  - A commit in the PR not matching Conventional Commits
  - Why a separate tier: annex `rationale.md`.
- **Warning only** (surfaced, does not block):
  - Dependency audit findings below `high` severity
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
- A release that can't be rolled back (an app-store submission) is never
  run by an agent: the Ops agent verifies the build and stops, and the
  developer submits it.
- To roll back a bad production deploy, make the last known-good
  deployment live again, without waiting on a new CI run. How: stack
  profile, "Rollback".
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
  versions. Immediately after promotion, re-run the dependency audit
  and `gitleaks` against the now-live (reverted) commit, not just the commit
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
> audit and `gitleaks` re-check is automated once the rollback is
> confirmed and executed.

## Proposal log
See the master spec, section 6.

## Changelog
See `guilds/ops-infra/changelog.md`.
