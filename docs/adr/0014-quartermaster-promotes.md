# ADR 0014: Quartermaster promotes the staged deployment

## Status
Accepted — implemented 2026-12-21 (guildhallVersion 0.1.55,
agentTemplatesVersion 0.1.26). Supersedes ADR 0013's "the developer
promotes"; the rest of ADR 0013 stands.

Confirmed by the developer in conversation, 2026-12-21.

## Context
ADR 0013 made every merge to `main` a staged production deployment and
had the developer promote it at `/quest-ship`, so no agent held a host
credential. In practice the developer already approves what ships at the
scope Checkpoint, and promoting by hand is one more step after
Quartermaster has verified everything. The developer wants Quartermaster
to deploy at `/quest-ship` itself.

## Decision
- **Approval is the scope Checkpoint.** Approving it authorises
  Quartermaster to publish that feature set.
- **Quartermaster promotes.** After the suite, the checks and the staged
  deployment's own checks (commit, healthcheck, Lighthouse on its URL)
  pass, it runs `vercel promote <url> --yes`, confirms production serves
  that commit, then monitors. Any failed check blocks promotion.
- **Authentication.** The host CLI's own login in a local session, or
  `VERCEL_TOKEN` (ideally scoped to the Quest's team, with an expiry)
  elsewhere. No token is committed or written to a file.
- **No login, no promotion.** If `vercel whoami` fails, Quartermaster does
  not ask for a token: it falls back to ADR 0013, and its "Next step"
  line tells the developer how to promote.
- **Rollback** stays `agent-recommended, human-confirmed`.

Steps: (1) this ADR and the spec; (2) Ops/Infra Guild ("Environment
strategy", `vercel-preset.md`); (3) AI/Agents example and templates
(Quartermaster, `/quest-ship`), with `vercel ls --environment production`
replacing the deprecated `--prod`; (4) versions and changelogs.

## Alternatives considered
- **Keep the developer promoting (ADR 0013)** — no credential in reach,
  but a manual step after an approved, verified ship.
- **Promote from CI on a release tag** — no local credential, but a new
  workflow, a repository secret and a tag step for every ship.

## Consequences
- A local session's agent acts with the developer's whole Vercel login,
  not only this project; a scoped token narrows that.
- Production changes inside `/quest-ship`, between the scope Checkpoint
  and Quartermaster's Checkpoint, which then reports what went live.
