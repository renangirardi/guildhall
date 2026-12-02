# Code Style Guild — Scope and enforcement maturity

> Annex of `guilds/code-style.md` (see its "Annexes" index). Read when:
> proposing a change to this Guild.
> A section cited as "above" or "below" may live in `guilds/code-style.md` or
> another annex; its "Annexes" index says where.

## Out of scope

**Real gap, not a conscious decision:** the manifest lists this Guild as
applying to every Quest, but "Tooling" and the "Components" naming rule
only cover a web-app Quest on the default Next.js stack:
- **ESLint config and component naming for cli/script Quests** — no
  equivalent tooling setup or naming standard has been defined for a
  cli/script Quest. This traces back to the same root gap the
  Architecture Guild already flagged in its own "Out of scope": that
  Guild hasn't defined a default stack for a cli/script Quest yet, so
  this Guild has nothing concrete to configure tooling against. Worth a
  `guild-proposals.md` entry once the Architecture Guild's cli/script
  default stack gap closes and a real cli/script Quest is attempted —
  not guessed at now with no Quest to validate against.

**Conscious minimum-scope decisions**, by contrast — deliberately not yet
covered:
- **Import conventions** (ordering, absolute vs. relative paths, a
  mandated `@/*` path alias) — not standardized. No Quest has surfaced
  real friction from inconsistent import style; the MVP calculator
  (master spec, section 9) was small enough that it never came up, and
  `eslint-config-next` doesn't enforce an import order out of the box.
  Revisit once a Quest large enough to make inconsistent imports an
  actual reviewing cost is built.
- **A linting rule set stricter than `eslint-config-next` + Prettier**
  (e.g. banning `any`, enforcing exhaustive `useEffect` dependencies
  beyond the defaults) — the Architecture Guild's `strict: true`
  TypeScript requirement already covers the highest-value part of this;
  a stricter lint layer on top is not yet justified by a real Quest
  hitting a gap it would have caught.

These are candidates for a future revision of this Guild once real
Quests surface a concrete need, not something to re-propose from scratch
via `guild-proposals.md` — the same generalization discipline the
Architecture and Security Guilds' own "Out of scope" sections apply to
their deferred items.

## Enforcement maturity
"Branch naming" and "Commits" are the strongest `automated (custom)`
candidates and were implemented directly as such above rather than left
as future work — a name or message matching a fixed pattern is exactly
the kind of mechanical, script-able check the Data Guild's
point-in-time-recovery flag and the AI/Agents Guild's cross-guild
forward-reference scan both used the same reasoning for. Of the rules
still `agent-reviewed`, "one component per file" in "Naming conventions"
is the next-best candidate: detecting more than one top-level exported
component in a single `.tsx` file is a narrow, mechanical check, the
same shape as the "component has a test file" rule that already matured
in the Testing/QA Guild. "No dead code" is a plausible but weaker
candidate — a heuristic (consecutive comment-prefixed lines that parse
as valid syntax) can flag likely dead code, but distinguishing that from
an intentionally-commented example or snippet still needs a human look.
The Language rule's split is already about as automated as it can get:
the non-ASCII/stopword scan is `automated (custom)` today, but telling a
genuine leaked word from a proper noun or an English word that happens
to trigger the heuristic is the same kind of judgment call the Security
Guild's `NEXT_PUBLIC_` name heuristic runs into — likely to stay a
flag-for-review check indefinitely, not a hard block. "Comment the WHY,
never the WHAT," by contrast, is not a maturity candidate at all: whether
a specific comment earns its place depends on reading intent, the same
way the Documentation Guild's own ADR-worthiness test does.
