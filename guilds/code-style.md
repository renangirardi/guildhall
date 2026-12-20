# Code Style Guild

> Applies to: all Quests
> Scope: "Tooling" (the specific ESLint preset) and the "Components" line
> under "Naming conventions" assume the default Next.js/TypeScript
> web-app stack (Architecture Guild). Every other rule here — naming for
> functions/variables/constants, Commits, Branch naming, Language,
> Comments and dead code — applies regardless of stack. Tooling and
> component naming for a cli/script Quest are not yet defined (see "Out
> of scope").
> Status: active

## Purpose
Defines the surface-level conventions every Quest's code must follow:
tooling, naming, commit and branch format, comment discipline, and the
language every artifact is written in. "Surface-level" is a deliberate
boundary, not a vague one — the Architecture Guild's "Type checking" rule
draws the line explicitly: *"the Code Style Guild owns linting and
formatting — surface-level conventions that don't change program
behavior."* Type strictness lives in the Architecture Guild because it's
what makes that Guild's own layering guarantees enforceable at compile
time; this Guild owns everything that's a convention rather than a
guarantee. Several other Guilds already assume specific rules here hold,
rather than restating them:
- The Ops/Infra Guild's CI pipeline runs the ESLint and Prettier checks
  this Guild defines as its own "Lint" and "Format check" steps, and its
  "what blocks a deploy" list blocks on both directly — the same
  ownership split the Architecture Guild's "Type checking" and the
  Security Guild's "Dependencies" rule already established with
  Ops/Infra: this Guild owns the rule, Ops/Infra owns *where* it runs and
  what it blocks.
- The Documentation Guild's "Code documentation" rule does not define its
  own commenting philosophy — it explicitly builds on this Guild's
  comment-the-WHY-never-the-WHAT rule below, adding only the narrower
  question of when a `/lib` doc-comment is warranted.
- The AI/Agents Guild's Reviewer role (Warden) is defined as "Security +
  Code Style checklist, **including the language check**" — that's the
  Language rule below. Its "Logging a `guild-proposals/` entry" rule
  also points here directly: a Quest-specific decision gets documented
  "inline (a code comment only if the WHY is non-obvious, per the Code
  Style Guild)."
- The Documentation Guild's own "Out of scope" defers a CHANGELOG.md
  convention to "commit history (Conventional Commits, per the Code
  Style Guild)... for now" — the Commits rule below is what that line
  points at.

Consulted by the Builder agent during scaffold and implementation
(the `/quest-embark` scaffold and `/quest-forge`, alongside the Ops/Infra and Security
Guilds) and by the Reviewer agent as part of its code-review checklist
(Warden, `/quest-forge`), per the AI/Agents Guild's role definitions.

## Rules

### Annexes
Rules needed only in specific situations live in `guilds/code-style/`; read
an annex when its trigger applies. A reference to a section of this
Guild by name resolves to the file below.

- **`lint-config.md`** — scaffolding a Quest or changing its lint config.
  Sections: "ESLint", "dependency-cruiser", "Pure folders: globals too".
- **`violation-baseline.md`** — `/quest-adopt`, or a Quest with a recorded
  baseline of existing violations.
- **`scope-and-maturity.md`** — proposing a change to this Guild.
  Sections: "Out of scope", "Enforcement maturity".

### Tooling
- ESLint (`eslint-config-next`, the Next.js default) + `eslint-config-prettier`
  to disable formatting rules that would otherwise conflict with Prettier.
- Prettier for formatting, with an explicit config committed to the repo
  rather than relying on undocumented defaults:
  `{ "semi": true, "singleQuote": false, "trailingComma": "all", "printWidth": 80 }`
- The scaffold ships a `.prettierignore` listing `guilds/`, `.claude/`,
  `.guildhall-lock.json`, `.quest-progress.json`, `*.md` and generated
  files: formatting would rewrite Guild files and approved documents.
  It never lists a source folder or file.
- **Why an explicit Prettier config, not defaults**: Prettier's own
  defaults have changed across major versions before; pinning the values
  in this Guild means every Quest scaffolded at any point in time
  formats identically, instead of drifting based on which Prettier
  version happened to be current at scaffold time.
- **Why `eslint-config-prettier` specifically**: this isn't a
  hypothetical concern — the MVP (master spec, section 9) hit this
  exact problem. The agent building it needed `eslint-config-prettier`
  to resolve an ESLint/Prettier rule conflict that neither tool flags on
  its own, and that need wasn't written into any Guild at the time. It's
  a baked-in lesson now, not something a future Quest should have to
  rediscover.
- **Why `eslint-config-next` as the base, not a hand-rolled rule set**:
  it ships a maintained baseline (React hooks rules, basic accessibility
  checks) for the default stack at no setup cost — the same "don't build
  what the ecosystem already solved" reasoning the Architecture Guild
  uses for defaulting to Next.js API Routes over a separate backend
  service.
> Enforcement: automated — `eslint` + `prettier --check` in CI (Ops/Infra
> Guild's pipeline, steps 4-5); both are in that Guild's blocking list.

### File size, function size and module boundaries
- A source file has at most **300 lines** and a function at most **50
  lines**, blank lines and comments not counted. Test files are exempt
  from the function limit (a `describe` block is a function), not from
  the file limit. Generated files (e.g. the Prisma client) are ignored.
- Module boundaries are checked with `dependency-cruiser`: no circular
  imports, `/lib` never imports from `/components`, `/app` or `/hooks`,
  and `/hooks` never from `/components` or `/app` (Architecture Guild).
- Exact ESLint and dependency-cruiser config: annex `lint-config.md`.
  Artificer adds both at the scaffold; they are never loosened to make
  a change pass — a file over the limit is split by responsibility
  (Architecture Guild, "Codebase map and module granularity"). Only
  exception: annex `violation-baseline.md`.
- **Why these numbers**: an agent reads a whole file to change it; a
  300-line file fits in a read with room left for its callers, and a
  50-line function can be reviewed at once. They match the markdown
  limits' intent (AI/Agents Guild, "Size limits for agent-read
  markdown"): keep every unit an agent reads small enough to read whole.
- For a Quest not on the default stack, the same limits apply through
  that stack's linter; the exact config is undefined until such a Quest
  exists (see "Out of scope").
> Enforcement: automated — ESLint `max-lines` / `max-lines-per-function`
> run inside the existing blocking `eslint` CI step; `depcruise` as its
> own blocking CI step (Ops/Infra Guild). Evidence: guildhall,
> 2026-12-01 — no rule capped code size; developer decision (ADR 0008).

### Naming conventions
- **Components**: PascalCase (`Calculator.tsx`), one component per file.
  - **Why PascalCase**: matches the wider React community convention, so
    a component is visually distinguishable from a regular function or
    hook at a glance without needing Guild-specific knowledge to read.
  - **Why one component per file**: the file name and the component name
    become the same fact stated twice, which is what makes the
    Architecture Guild's `/components` folder scannable by name alone —
    a file's name reliably tells you what's in it, without opening it.
- **Functions and variables**: camelCase.
- **Constants**: SCREAMING_SNAKE_CASE, reserved for true module-level
  constants that never change at runtime — not for `let` bindings, React
  state, or a config object that's merely uppercase-by-habit.
  - **Why**: a name in this casing is a signal on sight — "this value is
    fixed" — which is only true, and only useful, if the convention isn't
    diluted by applying it to things that actually do change.
- **Non-component files** (`/lib`, utility modules): lowerCamelCase
  matching the file's primary export (e.g. `calculateTotal.ts` exporting
  `calculateTotal`). This is the same convention the Testing/QA Guild's
  own file-organization example already assumes (`calculate.ts` →
  `calculate.test.ts`) — this rule makes that assumption explicit rather
  than leaving it implied by example only.
- **Theme files**: when no export is primary and all share one theme, the
  file is named after the theme (e.g. `workoutFormItems.ts`). Generic
  names (`utils`, `helpers`, `common`) are not allowed.
- **Test code** follows the same rules. A change that retargets a test
  helper, key or constant renames it, so no name still describes the old
  target (storva, 2026-12-17).
- Files under `/app` follow the Next.js App Router's own fixed naming
  (`page.tsx`, `layout.tsx`, `route.ts`) — the framework decides those
  names, not this Guild.
> Enforcement: automated — ESLint naming rules where available
> (components, casing); "one component per file" and the constants
> convention are agent-reviewed today (see "Enforcement maturity").

### Commits
Conventional Commits format: `type: description` (e.g. `feat: add session
history`, `fix: correct rounding in calculator`, `chore: bump dependency`).
Common types: `feat`, `fix`, `chore`, `test`, `docs`, `refactor`.
- **Why**: a consistent, parseable commit format makes history scannable
  at a glance (what kind of change is this, without opening the diff),
  and it's the substrate the Documentation Guild's own "Out of scope"
  section already leans on: with no dedicated CHANGELOG.md convention
  yet, commit history *is* the changelog for now — that only works if
  the format is consistent enough to read as one.
> Enforcement: automated (custom) — commit-msg hook or CI check against
> the Conventional Commits pattern.

### Branch naming
`type/short-kebab-description`, using the same type vocabulary as
Conventional Commits above (e.g. `feat/session-history`,
`fix/rounding-error`).
- **Why this belongs here now**: the Ops/Infra Guild's CI pipeline and
  branch-protection rules already assume every change reaches `main`
  through a pull request from a named branch — that dependency exists
  today, not hypothetically. Conventional Commits already solved this
  exact "give every change-of-a-given-kind a consistent, greppable
  prefix" problem for commit messages; leaving the branch itself
  unconventioned is the same gap one level up, not a different problem.
  Reusing the same type vocabulary means the two conventions reinforce
  each other instead of introducing a second, inconsistent taxonomy to
  remember.
> Enforcement: automated (custom) — a CI check (or pre-push hook)
> validating the branch name against
> `^(feat|fix|chore|test|docs|refactor)\/[a-z0-9-]+$`. Dependabot's PRs
> skip this and the commit check (Ops/Infra, `pipeline-cases.md`).

### Language
- Every artifact in the repository must be written in English: code,
  variable/function names, comments, tests, commit messages, and
  documentation (README, Quest Brief, Guild documents, ADRs).
- Runtime-facing content (error messages, UI text) must also be in
  English.
- Conversation with the developer (chat, decision discussions) may stay
  in the developer's preferred language — it is not a repository
  artifact. This split is what the master spec's own authoring process
  runs on today (spec section 8): guild documents are drafted and
  discussed in Portuguese conversation, but every committed file is in
  English.
- **This is no longer a hypothetical policy.** When this rule was first
  written, it had zero real evidence behind it. It now has nine —
  Architecture, Security, Testing/QA, Ops/Infra, Monitoring, Data,
  AI/Agents, Documentation, and this Guild are all fully in English,
  produced through Portuguese-language authoring conversations the whole
  way. That's the concrete reference for what "every artifact" means in
  practice: prose, rule text, code samples, and file paths in English,
  with no exception carved out for a guild document just because its own
  authoring discussion wasn't.
- The Reviewer agent checks for leaked Portuguese in code, comments, and
  docs as an explicit line item of its code-review checklist (Warden,
  `/quest-forge`) — named directly in the AI/Agents Guild's role
  definition for Reviewer ("Security + Code Style checklist, including the language
  check") and in the master spec (section 5).
> Enforcement: agent-reviewed — Warden scans for letters with diacritics
> (U+00C0 to U+017F, except `×` and `÷`) and Portuguese stopwords
> (`não`, `que`, `para`, `é`), then judges each hit. Typographic
> punctuation is allowed. Accented letters in test string literals and
> quoted examples in docs are allowed once confirmed deliberate. No CI
> step runs this scan (see "Enforcement maturity").

### Comments and dead code
- **Comment the WHY, never the WHAT.** A comment is warranted only when
  it captures something the code itself can't: a hidden constraint, a
  subtle invariant, a workaround for a specific bug, or behavior that
  would genuinely surprise a reader. A comment that restates what a
  well-named identifier and its types already say isn't documentation —
  it's noise that rots the moment the code around it changes.
  - This is the general philosophy the Documentation Guild explicitly
    builds on rather than redefining: its own "Code documentation" rule
    adds only the narrower case of when an exported `/lib` function
    additionally earns a doc-comment for its contract (a precondition, a
    non-obvious return value, a unit) — it does not restate this rule.
  - Comments are code, and follow the Language rule above without
    exception: a comment explaining a workaround is not exempt just
    because it's prose rather than a variable name.
- **No dead code.** No commented-out code should be left in a commit —
  remove it or don't commit it in the first place.
  - **Why**: git history already preserves anything genuinely worth
    keeping around; commented-out code left in a file just adds a second,
    unreliable place to look, with no signal for whether it's disabled-
    on-purpose or simply forgotten.
> Enforcement: agent-reviewed. "No dead code" is a plausible future
> automated (custom) candidate (see "Enforcement maturity"); whether a
> given comment actually earns its place stays a judgment call.

## Proposal log
See the master spec, section 6.
