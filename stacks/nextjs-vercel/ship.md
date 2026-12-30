# Stack profile: Next.js on Vercel — Ship

> Holds: CI, host, monitoring and rollback.
> Read by: Quartermaster; Artificer when scaffolding.
> Principles live in the Guilds; this file holds only what is specific
> to this stack (ADR 0015).

## Read only when needed
- **`vercel-preset.md`** — scaffolding or deploying to Vercel. Sections:
  "Framework Preset: vercel.json and first-deploy verification", "Node
  major pinned in `engines`", "Staged production deployments".
- **`ship-cases.md`** — the Lighthouse job, no Vercel link yet, or the
  audit before promotion. Sections: "Lighthouse on the Preview
  deployment", "A Quest not linked to Vercel yet", "Accessibility audit
  before promotion".
- **`database.md`** — the Quest has a server-side database: the migration
  job, its preview branch, the healthcheck.

## CI commands
Steps and order: Ops/Infra Guild, "CI/CD pipeline".

| Step | Command |
| --- | --- |
| 4 Lint | `eslint` and `npm run lint:deps` (dependency-cruiser) |
| 5 Format | `prettier --check` |
| 6 Types | `tsc --noEmit` |
| 7 Tests | `vitest --coverage` |
| 9 Dependency audit | `npm audit` |
| 10 Build | `next build` |
| 11 Accessibility (web-app) | Lighthouse CI on the PR's Vercel Preview URL |

- Step 11 fails when the Accessibility category score drops below the
  UX/Frontend Guild's threshold ("Accessibility baseline (WCAG AA)").
  `api` Quests have no page to audit, so they skip it.
- Coverage ratchet: `vitest.config.mts` sets
  `coverage.thresholds.autoUpdate` to `(n) => Math.floor(n)`. Whole
  points leave room between Node versions.
- Local hooks are installed with `husky`. A GUI client (e.g. GitHub
  Desktop) may not see Node, and the hook then fails with "command not
  found": see "Hooks in a GUI client" below.

### Hooks in a GUI client
Once per machine, the developer creates `~/.config/husky/init.sh`, which
Husky runs before every hook of every project. It makes Node visible:
the version manager's startup lines (e.g. nvm's), or, with Node installed
directly, its folder:
```sh
# Windows, default Node installer; use the folder `where node` reports
export PATH="/c/Program Files/nodejs:$PATH"
```
- When scaffolding hooks, Artificer lists this step for the developer. An
  agent doesn't write the file: it is outside the repo.
- Never commit a machine's Node path in a hook, and never answer this
  failure with `--no-verify`, which skips the check.
- Evidence: calculator-quest (ADR 0003). The fix is Husky's documented
  one; not yet confirmed on Windows with GitHub Desktop.
> Enforcement: agent-reviewed.

## Host
- Vercel, connected directly to the Quest's GitHub repo (validated in
  the MVP).
- **Linking is the developer's step**: creating the Vercel project and
  authorizing its GitHub integration is a one-time manual action, before
  the first deploy. An agent asks for it, with the steps, and never
  reports it as done by itself. Linking deploys `main` at once, so first
  follow `ship-cases.md`, "A Quest not linked to Vercel yet".
  Evidence: calculator-quest, step 10 (Quartermaster).
- Configured at scaffold: the framework preset, pinned by a committed
  `vercel.json` (`vercel-preset.md`), and the production environment
  variables. Build command and output directory stay at Next.js defaults
  unless the Quest Brief explicitly requires an override.
- Previews come from Vercel's GitHub integration, with no extra
  configuration.
> Enforcement: automated (custom) — only for checking that the Vercel
> project exists and is linked to the repo, once the developer has linked
> it; the environment variable content itself is agent-reviewed.

## Environment variables
Entered in the Vercel project dashboard or with `vercel env add`, scoped
to Production, Preview or Development. A leaked secret is rotated there,
then redeployed.

## Logs, metrics and alerts
- Vercel captures stdout/stderr, so `console.log`/`console.error` with a
  JSON string is enough. Read them in Runtime Logs.
- Metrics: Vercel's per-function invocation, error and duration metrics
  (no setup), plus Web Analytics and Speed Insights.
- The scaffold installs `@vercel/analytics` and `@vercel/speed-insights`
  and adds `<Analytics />` (from `@vercel/analytics/next`) and
  `<SpeedInsights />` (from `@vercel/speed-insights/next`) to the root
  layout. This is code Artificer writes, not a dashboard toggle: without
  it there is no data to show. Evidence: calculator-quest, step 11
  (Quartermaster). Exception: Monitoring Guild, "Metrics".
- If Vercel requires a one-time enablement in the dashboard before data
  appears, tell the developer when finishing the scaffold.
- Vercel emails the connected account on a failed deploy.
> Enforcement: automated (custom) — a scaffold-time script checks both
> packages are in `package.json` and that the root layout renders both
> components (or that `docs/architecture.md` states the exception).

## Rollback
Vercel keeps every deployment immutable at its own URL: promote the last
known-good one with "Promote to Production" in the dashboard or
`vercel rollback`. It takes effect immediately, without a new CI run.
Who confirms, and what to re-check: Ops/Infra Guild, "Rollback".

The Quest's committed `.claude/settings.json` makes Claude Code ask the
developer before the command runs, whichever agent runs it. Artificer
adds these rules when scaffolding or adopting, merged into an existing
file:
```json
{
  "permissions": {
    "ask": ["Bash(vercel rollback *)", "Bash(npx vercel rollback *)",
      "Bash(npx --yes vercel rollback *)"]
  }
}
```
- An `ask` rule wins over any `allow` rule. It matches the command as
  usually written, so it backs up the instruction and doesn't replace it:
  promoting an older deployment with `vercel promote` isn't caught.
> Enforcement: automated — Claude Code's permission rules, for the
> commands above; agent-recommended, human-confirmed for the rest.
