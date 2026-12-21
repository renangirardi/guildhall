# ADR 0013: Merging to `main` does not deploy; `/quest-ship` promotes

## Status
Accepted — implemented 2026-12-21 (guildhallVersion 0.1.54,
agentTemplatesVersion 0.1.25). Each Quest still has to turn staged
deployments on (Ops/Infra annex `vercel-preset.md`). Who promotes:
superseded by ADR 0014 (Quartermaster promotes).

Confirmed by the developer in conversation, 2026-12-21.

## Context
Each `/quest-forge` ends with Warden's approval and a pull request merged
into `main`. The host deploys `main` on every merge (Vercel's Git
integration), so every feature reaches production on its own, and
`/quest-ship` can only verify after the fact (Ops/Infra, "A host that
deploys on merge", guilds 0.1.53). Quartermaster was designed to verify
first and deploy second; deploy-on-merge reversed that order. The
developer wants production to change only at `/quest-ship`.

Vercel can keep a merge from going live: with "Auto-assign Custom
Production Domains" disabled (Settings > Environments > Production >
Branch Tracking, all plans), each push to the production branch builds a
staged production deployment with production environment variables and
its own URL, and promoting it assigns the domains without rebuilding.

## Decision
- **Merge is not deploy.** Features still merge into `main` after
  Warden's Checkpoint. Production does not change: the host builds a
  staged production deployment.
- **`/quest-ship` promotes.** Quartermaster picks the staged deployment of
  the shipped commit, verifies it (suite, `main` CI, the Lighthouse
  accessibility audit against its URL), and the developer promotes it.
  No agent holds a host token; Quartermaster says how to promote.
- **Rollback** stays promotion of an earlier deployment.
- **Next step.** The last Checkpoint of every skill, and any Checkpoint
  that needs an action outside the conversation, ends with one short
  "Next step" line for the developer: what to do now and what it
  changes (merge PR #N, production unchanged; promote `<url>`, ...).
- **Hosts without staged deployments** keep the current rule, "A host
  that deploys on merge", as the exception.

Steps: (1) this ADR and the spec; (2) Ops/Infra Guild ("Environment
strategy", "What blocks a deploy", `vercel-preset.md`,
`pipeline-cases.md`); (3) AI/Agents Guild, the "Next step" rule;
(4) templates (Quartermaster, `/quest-ship`, `/quest-forge`, Warden, every
skill's last Checkpoint); (5) versions and changelogs. Each Quest then
disables auto-assignment on its host, by the developer.

## Alternatives considered
- **A long-lived `develop` or `staging` branch**, merged into `main` only
  at `/quest-ship` — duplicates branch protection and CI, needs a
  back-merge after every hotfix, fails the branch-name and commit-format
  checks on release PRs, and lets two branches drift.
- **Quartermaster promotes with a host token** — removes one manual
  step, but puts a production credential in an agent's reach.

## Consequences
- Between ships, `main` is ahead of production; `deploys[]` in
  `.quest-progress.json` records the commit that is live. App changes
  that are not features (Dependabot, fixes) also wait for a ship, so
  `/quest-ship` ships them even when no feature is new (guilds 0.1.56).
- The accessibility audit becomes a gate before promotion instead of a
  check after it.
- Not yet confirmed on a real Quest: whether a staged deployment's URL
  is behind Deployment Protection (affects Lighthouse), and whether
  Vercel sends `deployment_status` for it. The first Quest to switch
  checks both.
