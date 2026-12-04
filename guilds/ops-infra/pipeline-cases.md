# Ops/Infra Guild — Pipeline special cases

> Annex of `guilds/ops-infra.md` (see its "Annexes" index). Read when:
> scaffolding CI, a Dependabot PR, Lighthouse on a Preview, a Quest not
> linked to Vercel, or one that commits directly to `main`.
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

## Lighthouse on the Preview deployment
CI step 11 needs the Preview URL and must get past Vercel Deployment
Protection. Recipe (written 2026-12; **not yet seen running**):
- A workflow triggered by `deployment_status`, acting on state
  `success` and environment `Preview`, auditing
  `deployment_status.environment_url`.
- When protection is on, send the `x-vercel-protection-bypass` header
  from a `VERCEL_AUTOMATION_BYPASS_SECRET` repository secret.
- Keep the report as a workflow artifact (`upload.target: filesystem`),
  not in public storage. Set `upload.outputDir` to a folder that is not
  hidden: `upload-artifact` skips hidden files by default.
- Lighthouse writes the extra headers, so the bypass secret too, into
  each report. Before the upload, replace the secret in those files and
  fail the job if it is still found.

GitHub reports a job skipped by `if` as successful, so a required check
can look green before Lighthouse ran. On a Quest's first PR, confirm
that the gate really blocks: it must be red on a score below threshold
and not green before the audit ends. Record the result in
`docs/accessibility.md`.
> Enforcement: agent-reviewed — Warden checks the recorded result.

## When branch protection is unavailable
A private repository on GitHub Free has none: the API answers 403, for
rulesets too. It is a "tooling" row naming the choices: a paid plan, a
public repository, or accept. Until it is decided, the merge button stays
enabled while CI is red, so the developer merges only with every blocking
job green, and Warden lists the PR's checks at its Checkpoint.
> Enforcement: manual — the developer, with Warden's list.

## A Quest not linked to Vercel yet
There is no Preview, so step 11 never triggers:
- On each PR it is `unverified`, and said so at Warden's Checkpoint. This
  alone does not stop the merge: nothing is deployed.
- Linking the project deploys `main` to production at once. So before
  linking it, run `lhci autorun` against `next start` on `main`; a score
  below threshold is fixed first. `/quest-ship` does not start the first
  deploy without that result.
- On the first PR after linking, do the gate check above.
> Enforcement: agent-reviewed — Quartermaster, before the first deploy.

## Committing directly to `main`
Pull requests are the default. Committing to `main` is a deviation the
developer accepts at a Checkpoint, recorded in `docs/architecture.md`.
Its consequences, which that Checkpoint states:
- With Vercel linked to `main`, a push starts the production deploy and
  CI at the same time: no check blocks the deploy, branch protection
  does not apply, and code is live before `/quest-ship`.
- No Preview exists, so step 11 and the PR-only jobs never run.

What replaces those gates:
1. **Before each push**, run every deploy-safety item of "What blocks a
   deploy" that can run locally. The pre-push hook covers only tests.
2. **Commit format** also runs in CI on pushes to `main`, over the pushed
   commits. Branch naming does not apply.
3. **Before `/quest-ship`** (web-app), run `lhci autorun` against
   `next start`. A Lighthouse run on the Production deployment may
   confirm it afterwards, but comes too late to be the gate.
4. **At the Checkpoint**, every blocking item whose job can't trigger is
   listed as `manually verified` (with how) or `unverified`.
   `unverified` is not green: the developer decides whether to go on.
> Enforcement: automated for 2; agent-reviewed for the rest (Warden, and
> Quartermaster before deploying).
