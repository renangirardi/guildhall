# Code Style Guild

> Applies to: all Quests
> Scope: principles, for any stack. The linter, formatter, their config
> and the framework's own naming are in the Quest's stack profile,
> `guilds/stack/build.md` (ADR 0015); read the two together.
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
- The Ops/Infra Guild's CI pipeline runs the lint and format checks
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

- **`violation-baseline.md`** — `/quest-adopt`, or a Quest with a recorded
  baseline of existing violations.
- **`scope-and-maturity.md`** — proposing a change to this Guild.
  Sections: "Out of scope", "Enforcement maturity".

### Tooling
- Every Quest has a linter and a formatter; the stack profile names them.
- The formatter has an explicit config committed to the repo rather than
  relying on undocumented defaults. **Why**: defaults have changed across
  major versions before; pinned values format every Quest identically
  whatever version was current at its scaffold.
- The linter never enforces formatting: turn off the rules that would
  conflict with the formatter. The MVP (master spec, section 9) hit
  exactly this conflict, and neither tool flags it on its own.
- Prefer the maintained lint preset of the stack over a hand-rolled rule
  set: don't build what the ecosystem already solved.
- The scaffold ships the formatter's ignore file (`.prettierignore` for
  Prettier) listing `guilds/`, `.claude/`, `.guildhall-lock.json`,
  `.quest-progress.json`, `*.md` and generated files: formatting would
  rewrite Guild files and approved documents. It never lists a source
  folder or file.
> Enforcement: automated — lint and format check in CI (Ops/Infra Guild's
> pipeline, steps 4-5); both are in that Guild's blocking list.

### File size, function size and module boundaries
- A source file has at most **300 lines** and a function at most **50
  lines**, blank lines and comments not counted. Test files are exempt
  from the function limit (a `describe` block is a function), not from
  the file limit. Generated files (e.g. a data client) are ignored.
- Module boundaries are checked by a tool in CI: no circular imports, and
  pure logic never imports from the UI (Architecture Guild, "Separation
  of concerns").
- The stack profile names the tools and holds their exact config.
  Artificer adds both at the scaffold; they are never loosened to make
  a change pass — a file over the limit is split by responsibility
  (Architecture Guild, "Codebase map and module granularity"). Only
  exception: annex `violation-baseline.md`.
- **Why these numbers**: an agent reads a whole file to change it; a
  300-line file fits in a read with room left for its callers, and a
  50-line function can be reviewed at once. They match the markdown
  limits' intent (AI/Agents Guild, "Size limits for agent-read
  markdown"): keep every unit an agent reads small enough to read whole.
> Enforcement: automated — size limits inside the blocking lint step,
> module boundaries as their own blocking CI step (Ops/Infra Guild; tools
> in the stack profile). Evidence: guildhall,
> 2026-12-01 — no rule capped code size; developer decision (ADR 0008).

### Naming conventions
These apply unless the language of the stack has its own convention, which
the profile then states. Framework naming (components, routes) is also
there.
- **Functions and variables**: camelCase.
- **Constants**: SCREAMING_SNAKE_CASE, reserved for true module-level
  constants that never change at runtime — not for `let` bindings, UI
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
> Enforcement: automated — lint naming rules where available (casing); the
> constants convention is agent-reviewed today (see "Enforcement
> maturity").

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
