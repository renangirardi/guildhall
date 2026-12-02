# Ops/Infra Guild — Scope and enforcement maturity

> Annex of `guilds/ops-infra.md` (see its "Annexes" index). Read when:
> proposing a change to this Guild.
> A section cited as "above" or "below" may live in `guilds/ops-infra.md` or
> another annex; its "Annexes" index says where.

## Out of scope

**Real gap, not a conscious decision:** none — every item previously
listed in this section carries an explicit reason tied to this project's
current scale or an already-chosen substitute, not silence born of never
having gotten there (see below).

**Conscious minimum-scope decisions:**
- **Infrastructure as code** (Terraform or equivalent) — Vercel's own
  dashboard/CLI configuration is the standard for now.
- **A persistent staging environment** — preview-per-PR fills that role
  at the current scale, per "Environment strategy" above, which already
  states this directly as a Rule rather than leaving it only as a
  deferral here.
- **Multi-region deploys, CDN/caching strategy, blue-green or canary
  releases** — not a need any Quest has surfaced yet.
- **Alerting on production incidents** — owned by the Monitoring/
  Observability Guild; this Guild stops at "the deploy succeeded." Unlike
  the three items above, this one is a permanent ownership boundary, not
  a temporary deferral — it isn't expected to ever move back into this
  Guild's scope.

The first three are candidates for a future revision of this Guild once
real Quests surface a concrete need, not something to re-propose from
scratch via `guild-proposals.md`. The fourth already has a home — the
Monitoring/Observability Guild — so there's nothing left to revisit here.

## Enforcement maturity
The most likely `agent-reviewed` candidate to mature into `automated`
(per the master spec, section 10) is the environment-variable placement
judgment in "Environment variables and secrets in production" — deciding
whether a given variable belongs in Production, Preview, or both. Most
Quests will draw that line the same mechanical way (e.g. anything named
or tagged as a test/sandbox key defaults to Preview-only, everything else
goes to both), which is exactly the kind of narrow, repeatable judgment
that matured into a script for the "component has a test file" check in
the Testing/QA Guild. The rollback confirmation gate, by contrast, is not
a maturity candidate — it stays a human checkpoint by design, not by
current tooling limitation.
