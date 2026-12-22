# Documentation Guild — Post-incident documentation

> Annex of `guilds/documentation.md` (see its "Annexes" index). Read when:
> writing up an incident.
> A section cited as "above" or "below" may live in `guilds/documentation.md` or
> another annex; its "Annexes" index says where.

## Post-incident documentation
Closes the Monitoring Guild's "Post-incident documentation format" item.
Applies only to Quests with a deploy target (web-app, api, mobile) — matching
the Monitoring Guild's own scope, since a CLI/script Quest has no running
process to have an incident in.

- **Trigger** — any incident the Monitoring Guild's "Incident response"
  rule detected and diagnosed, whether or not it ultimately required a
  human-confirmed corrective action.
- **What to document**, in one file:
  - **Timeline** — when it was detected, when it was diagnosed, when a
    corrective action was taken (if any), when it resolved.
  - **Root cause** — one paragraph: what actually broke and why, per the
    Ops agent's diagnosis.
  - **Impact** — what was affected and for how long (e.g. "healthcheck
    failing for 12 minutes; no user-facing downtime, since stale cached
    responses kept serving").
  - **Follow-up** — the fix that shipped, and whether the incident
    surfaced a gap worth a `guild-proposals/` entry under the
    AI/Agents Guild's generalization test (e.g. a Guild rule that would
    have caught this earlier).
- **Level of detail** — personal-project scale, not an enterprise
  postmortem: a single markdown file is enough. No blameless-culture
  ceremony, no stakeholder sign-off section — just enough for future-you
  to understand what broke and why without re-diagnosing it from scratch.
- **Where it lives** — `/docs/incidents/YYYY-MM-DD-short-title.md`,
  inside the Quest's own repository (not the guildhall repository) —
  it's part of that Quest's production history and stays with it even if
  the Quest is later archived.
- **Who writes it, and when** — the Ops agent, immediately after the
  incident resolves, using this Guild's format. It is not deferred to
  Scribe's next `/quest-ship` documentation pass (see "Incremental
  updates" above): an incident can happen at any point after a deploy,
  not only right before the next `/quest-ship` run happens, and the
  diagnosis is freshest immediately after resolution.
> Enforcement: agent-reviewed — both whether an incident clears the
> trigger and whether the write-up is complete enough are judgment calls.
