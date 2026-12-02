# ADR 0002: MVP validates "read the Guild before acting"

## Status
Accepted

## Context
Before building the full Guild set, a throwaway MVP tested the concept:
a calculator with session history, built from zero to a Vercel deploy
with Claude Code and three mini Guilds (Architecture, Code Style,
Security). The repository and deploy were deleted once the learnings
below were captured.

## Decision
Keep the core mechanism — agents read the relevant Guild before acting,
and flag decisions no Guild covers — and build the remaining Guilds on
the same pattern. Specific practices kept:
- Separate pure logic (`/lib`) from UI; it made both implementation and
  test generation easier. Still the implementation split inside
  `/quest-forge`: pure logic first, then UI consuming it.
- Human Checkpoints between architecture/scaffold and pre-deploy are
  enough control without micromanaging every step.
- Continuous deploy on Vercel (push → deploy) covers much of what an
  Ops/Infra Guild needs with no configuration effort.

## Consequences
- Gaps the agent hit became the first raw material for the proposal
  mechanism (spec section 6): Prettier rules weren't explicit in Code
  Style, and `eslint-config-prettier` (needed to stop ESLint/Prettier
  conflicts) wasn't in any Guild.
- The three mini Guilds were later raised to the same rigor as the
  others in a second review pass.
- Several Guilds still cite "the MVP (master spec, section 9)" as
  evidence; section 9 now indexes the ADRs, this one included.
