# Ops/Infra Guild — Pipeline special cases

> Annex of `guilds/ops-infra.md` (see its "Annexes" index). Read when:
> scaffolding CI, a Dependabot PR, no branch protection, a Quest that
> commits directly to `main`, or a host that deploys on merge. Cases of
> one host are in the stack profile, indexed in `guilds/stack/ship.md`.
> Evidence for every rule: storva (2026-11/12), one Quest so far.

## Dependabot pull requests
Dependabot's branch names can't match the Code Style pattern, and its
commits (`chore: Bump …`) fail commitlint's `subject-case` even with
`commit-message.prefix: chore`.
- CI steps 1-2 (PR hygiene) are skipped when the PR's **author** is
  `dependabot[bot]` (`github.event.pull_request.user.login`), not by
  branch prefix, which anyone can type.
- Every other check runs on its PRs unchanged; jobs that `need` steps
  1-2 must still run when those are skipped (next section).
- On `main`, the commits of a merged Dependabot PR are exempt from the
  commit format check, where that check exists.
- The scaffolded `dependabot.yml` sets `commit-message.prefix: chore`.
> Enforcement: automated (custom) — a condition in the CI workflow.
> Evidence: three storva Dependabot commits run through commitlint,
> 2026-12-03; all failed.

## Jobs after a skippable job
Steps 1-2 are skipped on pushes to `main` and on Dependabot PRs. GitHub
then also skips every job whose direct **or indirect** `needs` was
skipped, unless it has an `if` of its own.
- Steps 3-9: `if: ${{ !failure() && !cancelled() }}`.
- Build: `if: ${{ !cancelled() && needs.<job>.result == 'success' }}`, with
  one such test for each job it needs.

Evidence: storva's Build never ran on `main` (run of 2026-12-03); with the
condition it ran on PR #4.
> Enforcement: agent-reviewed — Warden, in any change to the workflow.

## Secret scan on pull requests
On a pull request, `gitleaks-action` lists the commits through the API;
with only `contents: read` it fails on a private repository before it
scans. Set on that job alone:
- `permissions`: `contents: read` and `pull-requests: read`.
- `GITLEAKS_ENABLE_COMMENTS: "false"`: a comment would need write access,
  and a leak fails the job anyway.

Evidence: storva PR #4, 2026-12-03: 403 without it, passed with it.
> Enforcement: automated — the job fails without the permission.

## When branch protection is unavailable
A private repository on GitHub Free has none: the API answers 403, for
rulesets too. It is a "tooling" row naming the choices: a paid plan, a
public repository, or accept. Until it is decided, the merge button stays
enabled while CI is red, so the developer merges only with every blocking
job green, and Warden lists the PR's checks at its Checkpoint.
> Enforcement: manual — the developer, with Warden's list.

## Committing directly to `main`
Pull requests are the default. Committing to `main` is a deviation the
developer accepts at a Checkpoint, recorded in `docs/architecture.md`.
Its consequences, which that Checkpoint states:
- With the host linked to `main`, a push starts the production deploy and
  CI at the same time: no check blocks the deploy, branch protection
  does not apply, and code is live before `/quest-ship`.
- No preview exists, so step 11 and the PR-only jobs never run.

What replaces those gates:
1. **Before each push**, run every deploy-safety item of "What blocks a
   deploy" that can run locally. The pre-push hook covers only tests.
2. **Commit format** also runs in CI on pushes to `main`, over the pushed
   commits. Branch naming does not apply.
3. **Before `/quest-ship`**, run step 11's audit, where the stack has
   one, against a local production build. A run on the production
   deployment may confirm it afterwards, but comes too late to be the
   gate.
4. **At the Checkpoint**, every blocking item whose job can't trigger is
   listed as `manually verified` (with how) or `unverified`.
   `unverified` is not green: the developer decides whether to go on.
> Enforcement: automated for 2; agent-reviewed for the rest (Warden, and
> Quartermaster before deploying).

## A host that deploys on merge
The default is a staged deployment Quartermaster promotes ("Environment
strategy", ADR 0013). When the host can't stage one, or the Quest hasn't
turned it on yet, production already serves the merged code before
`/quest-ship` starts:
- `docs/architecture.md` says so, and the pre-deploy gate is each PR's
  blocking CI plus the feature's Warden Checkpoint.
- `/quest-ship` is post-deploy verification. Quartermaster confirms the
  production deployment's commit is the expected one, re-runs the suite
  and checks the latest `main` CI run, and does not deploy again.
- A failing check or a regression found then is an incident: Quartermaster
  recommends rollback ("Rollback") or a fix forward through
  `/quest-forge`, and the developer decides.
Evidence: storva ships of 2026-12-16 and 2026-12-17 (`588b6e9` already
live at the scope Checkpoint).
