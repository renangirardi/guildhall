# Stack profile: Next.js on Vercel — Ship cases

> Read when: scaffolding the Lighthouse job, a Quest not linked to
> Vercel yet, or Quartermaster's audit before promotion.
> Step numbers are those of the Ops/Infra Guild, "CI/CD pipeline".
> Evidence for every rule: storva (2026-11/12), one Quest so far.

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

## Accessibility audit before promotion
Step 11 audits Previews, so a ship of several PRs is never audited as
a whole. At `/quest-ship` (web-app), Quartermaster runs the same
Lighthouse accessibility audit against the staged deployment's URL; a
score below threshold blocks promotion. On a host that deploys on merge,
it runs against the production URL after the fact instead.
A Quest that deliberately audits Previews only says so in
`docs/architecture.md`; Quartermaster then cites each shipped PR's
passing Preview audit, and a PR without one is `unverified`.
Evidence: storva, 2026-12-17 (the Accessibility workflow `skipped` on two
production deployments).
