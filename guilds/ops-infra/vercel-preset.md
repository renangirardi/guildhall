# Ops/Infra Guild — Framework Preset

> Annex of `guilds/ops-infra.md` (see its "Annexes" index). Read when:
> scaffolding or deploying to Vercel (`vercel.json`, its
> verification, the Node major in `engines`).
> A section cited as "above" or "below" may live in `guilds/ops-infra.md` or
> another annex; its "Annexes" index says where.

## Framework Preset: vercel.json and first-deploy verification
Vercel auto-detects a project's Framework Preset from whatever code sits
on `main` at the moment the Vercel project is first connected to the
repo. If that connection happens before any real Next.js code exists —
a Vercel project linked ahead of the Quest's first real commit, against
an empty or pre-scaffold `main` — it auto-detects "no framework" and
pins the preset to `Other`. That state does not self-correct once real
code lands, and nothing in "CI/CD pipeline" or "What blocks a deploy"
below is positioned to catch it: lint, type-check, tests, and
`next build` all still pass, since none of them talk to Vercel's
platform configuration. The project builds green through every CI job
and still fails at Vercel's own deploy step, with "No Output Directory
named 'public' found" — a platform-configuration failure, not a
code-quality one. Evidence: calculator-quest, step 10 (Quartermaster).
- **Fix, going forward** — the scaffold (the `/quest-embark` scaffold and `/quest-forge`)
  includes a committed `vercel.json` at the Quest root with
  `{"framework": "nextjs"}` by default. This makes the Framework Preset
  explicit in version control instead of inferred from auto-detection
  timing, so it no longer matters whether the Vercel project was
  connected before or after real application code exists.
  > Enforcement: automated (custom) — a scaffold-time script checks
  > `vercel.json` exists with `"framework": "nextjs"` at the Quest root.
- **Check, for what the fix above can't retroactively cover** —
  `vercel.json` only protects a Quest scaffolded after this rule
  existed; it does nothing for a Vercel project that was already
  connected and mis-detected earlier, or one where the preset was
  changed by hand in the dashboard after connection. The Ops agent
  (Quartermaster) closes that gap: the first time `/quest-ship` deploys
  against a Quest that already has real application code in
  `main` — not merely that the Vercel project exists and is linked,
  which "Deploy platform"'s enforcement above already checks —
  Quartermaster runs `vercel project inspect <name>` (read-only; it does
  not modify the project) and confirms the reported Framework Preset is
  `Next.js`. A mismatch is reported to the developer before the deploy
  proceeds, instead of surfacing only when the deploy itself fails. This
  is a one-time check per Quest, not something to repeat on every later
  first deploy — once confirmed (or corrected), `vercel.json` keeps it
  pinned for every deploy after.
  > Enforcement: agent-reviewed — a read-only inspection an agent
  > performs and reports on, not a CI script; Vercel exposes no
  > pre-deploy hook for this today.

## Node major pinned in `engines`
`package.json`'s `engines.node` pins the major (e.g. `"24.x"`), the same
one CI uses and the Vercel project setting names. An open range such as
`">=20"` lets Vercel pick its newest major, so production builds on a
Node that CI never ran (storva: a build warning on Node 26.x).
> Enforcement: agent-reviewed — Warden compares `engines.node` with the
> CI workflow's `node-version`.
