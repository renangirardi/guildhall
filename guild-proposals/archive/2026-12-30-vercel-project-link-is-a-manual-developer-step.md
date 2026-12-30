## Proposal: Linking the Vercel project is a manual developer step

**Guild**: Ops/Infra — today in its stack profile,
`stacks/nextjs-vercel/ship.md`, "Host".

**Context**: On calculator-quest's first deploy there was no `.vercel`,
no `vercel.json` and no Vercel CLI login. The Guild described the link
between the Vercel project and the GitHub repo as configured at scaffold
time, with `automated (custom)` enforcement, as if a script could create
it. "Host" still reads that way: it never says who creates the project
or authorizes the GitHub integration. `ship-cases.md`, "A Quest not
linked to Vercel yet", already covers what happens to the Lighthouse
step meanwhile, so that half of the original finding is resolved.

**Proposed rule**: Creating the Vercel project and authorizing its
GitHub integration is a one-time manual action by the developer, before
the first deploy; an agent asks for it and never claims to have done it.
`automated (custom)` covers only checking that the link exists. Same
shape as the uptime-monitor account in the Monitoring Guild, "Alerts".

**Evidence**: calculator-quest, step 10 (Quartermaster), logged in that
Quest's own `guild-proposals.md`; carried over on 2026-12-30 because the
repository is going to be deleted.

**Generalization test**: Every Quest on this profile goes through it once,
before its first deploy.

**Status**: accepted 2026-12-30 — `stacks/nextjs-vercel/ship.md`, "Host"
(guildhallVersion 0.1.60).
