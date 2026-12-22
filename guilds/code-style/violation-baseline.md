# Code Style Guild — Violation baseline

> Annex of `guilds/code-style.md` (see its "Annexes" index). Read when:
> `/quest-adopt` runs, or the Quest has `eslint-suppressions.json` or
> `.dependency-cruiser-known-violations.json`.
> Evidence: both tools run on a copy of storva, 2026-12-03 (ESLint 9.39,
> dependency-cruiser 18.9). ADR 0009.

A project that predates a rule records its existing violations once; from
then on only new ones block. This is the only exception to "never
loosened to make a change pass".

## What may be in it
- `max-lines` and `max-lines-per-function` (test files included), and
  dependency-cruiser violations.
- Another ESLint rule only if the developer names it at the
  `/quest-adopt` Checkpoint. Never `--suppress-all`.
- Never: secrets, input validation, `high`/`critical` vulnerabilities,
  failing tests, type errors, markdown limits. They are fixed, or the
  developer decides about them as deviations at that Checkpoint.

## Creating it
Once, at `/quest-adopt`, in a commit of its own, after the Guild's config
(`guilds/stack/lint-config.md`) is in place:
- `npx eslint . --suppress-rule max-lines --suppress-rule
  max-lines-per-function` writes `eslint-suppressions.json`. ESLint reads
  it by itself (9.24 or later).
- If `lint:deps` reports violations, `npx depcruise-baseline lib hooks
  components app --config .dependency-cruiser.cjs`, and add
  `--ignore-known` to `lint:deps`. Without violations do neither: the
  flag fails when the file is missing.
- List both files in `.prettierignore`; ESLint's output fails Prettier.

Outside `/quest-adopt`, no command that adds an entry is run.

## Shrinking it
- ESLint: a fixed violation makes `eslint` fail until
  `npx eslint . --prune-suppressions` runs; commit that with the fix.
- dependency-cruiser only warns about a stale entry. Remove it in the
  same change with `npx depcruise lib hooks components app --config
  .dependency-cruiser.cjs --baseline --baseline-mode shrink-only`; without
  that mode the command would add new violations.

## What the tools do not see
ESLint counts violations per file and rule. A file already listed can grow
with no error, and one long function can replace another. So every agent
that edits a listed file (Sentinel's test edits included):
- reports the file's counted lines, and its longest function, before and
  after, at its own Checkpoint, measured as below;
- increases neither. New code goes to a new module (Architecture Guild,
  "Codebase map and module granularity").

To measure, feed `git show <base>:<file>`, then the file itself, to
`npx eslint --stdin --stdin-filename <file> -f json --rule '<json>'`, where
`<json>` sets `max-lines` and `max-lines-per-function` to `max: 1` with the
config's own skip options. The largest "(N)" each rule reports is the
count. Why: a listed file grew in four storva features with every check
green, and each cost a fix cycle at Warden's review.

Moving a listed file drops its entry: the new path fails. Split it then,
or ask the developer before moving it.
> Enforcement: automated for new violations and for pruning ESLint's file
> (the blocking lint step); agent-reviewed for the rest — Warden compares
> the sizes, and treats any added entry as a blocking finding.
