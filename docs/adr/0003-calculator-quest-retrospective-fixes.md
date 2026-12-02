# ADR 0003: Apply the calculator-quest retrospective directly to Guilds

## Status
Accepted

## Context
`calculator-quest` was the first Quest to run the whole system of the
time: the single 12-step linear flow `/quest-flow` (Herald → Loremaster
→ Checkpoint → Artificer → Sentinel → Warden → Checkpoint →
Quartermaster deploy and monitoring), using the published `guildhall`
CLI. A post-Quest retrospective (2026-08-25) reviewed steps 2, 3, 6, 7,
8, 10 and 11 and found seven real gaps. An environment issue also came
up: the Husky `commit-msg` hook failed in GitHub Desktop on Windows
because it didn't see the full PATH (worked around via the terminal or
`--no-verify`; CI stays the real gate).

## Decision
Fix each gap directly in the owning Guild the same day, one version bump
each:
1. Testing/QA `0.1.0`→`0.1.1` — Vitest scaffold now resolves the `@/*`
   alias (`vite-tsconfig-paths`) and calls `cleanup()` between tests.
2. UX/Frontend `0.1.1`→`0.1.2` — the default `border` token (~1.7:1
   against `background`) stays, with its contrast limit documented.
3. Product/Ideation + AI/Agents `0.1.2`→`0.1.3` — the Quest `type` fixed
   at `init` is a default Herald confirms, not decides from scratch.
4. AI/Agents + Architecture `0.1.3`→`0.1.4` — new "Standard agent output
   locations" table; Loremaster writes `docs/architecture.md`.
5. Ops/Infra `0.1.4`→`0.1.5` — scaffold ships `vercel.json`
   (`{"framework": "nextjs"}`); Quartermaster runs a read-only
   `vercel project inspect` on first deploy.
6. Monitoring `0.1.5`→`0.1.6` — Artificer installs and wires
   `@vercel/analytics` and `@vercel/speed-insights` in the scaffold.
7. AI/Agents + CLI `0.1.6`→`0.1.7`, `package.json` `0.1.0`→`0.2.0` —
   new `process-gaps.md` for findings an agent concludes are real but
   not its scope to act on (spec section 6). No severity tag yet.

## Consequences
- Every fix is traceable to a retrospective step in each Guild's own
  changelog and in `CHANGELOG.md`.
- The retrospective exposed a structural problem these fixes didn't
  touch — the flow could only run a whole Quest at once — which led to
  ADR 0004.
- `calculator-quest` keeps one open proposal of its own: ship the
  Husky hook with the PATH export fixed by default (Code Style Guild).
