# Testing/QA Guild — Regression procedure

> Annex of `guilds/testing-qa.md` (see its "Annexes" index). Read when:
> running `/quest-forge` or `/quest-ship`, writing tests, or reviewing.
> A section cited as "above" or "below" may live in `guilds/testing-qa.md` or
> another annex; its "Annexes" index says where.

## Running the suite
Every agent or skill that runs the full suite (baseline, Artificer,
Sentinel, Warden, Quartermaster) keeps its output short:
1. A reporter that prints only counts and failures, and no console output
   from tests: `vitest run --reporter=dot --silent`, or the runner's
   equivalent. Never a per-test reporter (`json`, `verbose`) to the
   terminal.
2. Coverage only in a step that reports it (Sentinel, Quartermaster),
   as totals: `--coverage --coverage.reporter=text-summary`. Never the
   per-file table.
3. To inspect one failure, re-run only that file, not the suite.
4. `--silent` does not mute jsdom's virtual console ("Not implemented"
   messages, e.g. canvas `getContext` from axe's color-contrast rule).
   Stub the missing API in the test setup (e.g.
   `HTMLCanvasElement.prototype.getContext`), and confirm the axe
   results are unchanged after the stub.

Why: per-test output grows with every feature and is read three or four
times per `/quest-forge`, once per agent that runs the suite. Failure ids
(`<file> > <test name>`) still come from the failure summary.
> Enforcement: agent-reviewed — the Checkpoint "Suite" block needs only
> counts and failure ids.

## Recording the baseline
At the start of `/quest-forge`, before Herald runs:
1. Run the full suite once ("Running the suite" above).
2. Write `features[].baseline` in `.quest-progress.json`:
   `recordedAt`, `passing` (count) and `failing` (ids of failing tests,
   as `<file> > <test name>`).
3. If `failing` is not empty, tell the developer before Herald starts:
   the feature begins on a red suite, and those failures are not this
   feature's regressions. The developer decides whether to fix them
   first.
On the first `/quest-forge` of a Quest the suite may be empty; record
`passing: 0` and move on.

## Classifying a failure
For every test failing when the suite runs before a Checkpoint:
- **Already failing** — its id is in `baseline.failing`. Report it, but
  it doesn't block this feature unless this feature was meant to fix it.
- **New test failing** — the test didn't exist at baseline (added in
  this run; check with `git diff` against the baseline commit). Normal
  red-green work; it blocks until fixed, or accepted as a known defect.
- **Regression** — the test existed at baseline and wasn't in
  `failing`. Always blocks, with no accept-as-is. Artificer fixes the code, not the test
  (rule 3), unless the Feature Brief changed the expected behavior.

## Characterizing untested code
In a project whose `foundation.origin` is `adopt`, before a feature
changes the behavior of existing code that no test covers (found from the
Feature Brief and the codemap, or by Artificer's impact list):
1. `/quest-forge` delegates to Sentinel, before Artificer edits it, for
   tests of what that code does today, only as wide as the change.
2. Checkpoint: the developer sees the tests, and any behavior that looks
   like a bug. `features[].characterization` records the state.
3. On approval the skill records `baseline` again, the only time it may.
   From then on these are ordinary existing tests (rule 3 applies).
Evidence: ADR 0009.
> Enforcement: agent-reviewed — Artificer stops, and Warden flags a change
> to untested existing code with no characterization test.

## Reporting at the Checkpoint
Before its Checkpoint, every agent that edited files (Artificer and
Sentinel, in any mode) runs every local command the Quest's CI blocks on
(Ops/Infra Guild, "What blocks a deploy": lint, format check, type check,
tests, module boundaries, `guildhall check .`), not only the suite, and
lists each with its exit status under "CI checks". One repo script that
runs them all (e.g. `npm run check:ci`) keeps the list in step with CI.
Why: storva's CI went red on a 101-character line no local step had run,
and three later features each lost a fix cycle to a command left out.

Every Checkpoint from Artificer on opens with one block:

```markdown
**Suite**: 47 passing, 1 failing (baseline: 42 passing, 0 failing)
- Regressions: `lib/cart.test.ts > applies discount once` — <cause>
- New tests failing: none
- Already failing: none
- Known defects (`it.fails`): none
- CI checks: lint 0, format:check 0, typecheck 0, lint:deps 0, guildhall check . 0
- Existing tests changed: `lib/price.test.ts > rounds half up` —
  Feature Brief "Rounding", line 3: totals now round half-even
- Impact list reviewed: `lib/pricing/`, `lib/cart/` (depends on pricing)
```

A Checkpoint whose block shows a regression, a CI-blocking command
missing or failing, or an existing-test change without a justifying
Brief line, cannot be approved, not even by explicit acceptance: the
code is fixed, or the developer changes the Feature Brief and the test
changes with that line as its justification (rule 3).

**Authorising by subject.** When a feature removes or replaces a
behaviour, its Brief may authorise test changes by subject instead of a
closed list of files: "tests whose subject is X" (deleted) and "tests
that used X only as an example input" (retargeted, assertions kept; the
helpers, keys and constants that pointed at X are renamed, Code Style
Guild, "Naming conventions"). The block lists every file and test
actually changed. Warden checks both ways: each change fits an
authorised subject or line, and each Brief line that names a test
matches a change that happened (storva).

**Hygiene-only edits** to existing tests — setup or teardown, moving a
local helper into a shared `testing/` module, or a flush of pending work
before an assertion (`await act(async () => {})`, or a wait on a
concrete settled signal) — need no Brief line, as long as no assertion
changes. They go in their own `test:` commit, are listed under "Existing
tests changed" as hygiene, and Warden confirms that no assertion changed.
With React Testing Library, a test that asserts on an effect's cleanup
after an unmount or a `waitFor` flushes first: `waitFor` and `findBy*`
resolve on a DOM change, before React runs passive effects (storva, a
failure about 1 run in 25).

If CI blocks on coverage, Warden runs the coverage command once at the
end of its review, reports the result in its block and deletes the
generated `coverage/` folder, so the gate isn't first met after a push
(quest-ledger). When a coverage run raises the committed thresholds
(Ops/Infra Guild's ratchet), that change belongs to the agent whose run
did it — usually Sentinel — and its block lists the new numbers.

**Behaviour-preserving refactors.** When a Feature Brief says a refactor
of a pure function changes no output, Sentinel proves it once with a
seeded differential test — the base commit's copy against the new code
on generated inputs — reports the result, and deletes that test; the
regular tests stay (quest-ledger).

## Acceptance criteria to tests
Sentinel lists, in its Checkpoint summary, each acceptance criterion of
the Feature Brief next to the test that covers it. A criterion with no
test is a gap Warden flags. Those tests are never deleted when a later
feature lands; if a later Brief supersedes a criterion, that Brief says
so and the test changes under rule 3.

A criterion checked against the developer's real, private data can't be
a permanent test. Agents may check it read-only (a throwaway script, a
local server) and report numbers only, never the data; the criterion is
met when the developer confirms the page at Warden's Checkpoint
(quest-ledger).

## Known defects
A defect found by QA and not fixed yet may stay in the suite as
`it.fails`, so it is not forgotten. Since that keeps the suite green:
- It is committed only after the developer explicitly accepts the
  defect at a Checkpoint, recorded in the feature's `note` in
  `.quest-progress.json`. Until then the test is an ordinary failing
  one, and blocks.
- It is never used for a regression.
- It carries a "known defect" comment, and was seen failing on the
  intended assertion. It asserts one thing after a setup check, and no
  fixed timeout is its success condition.
- Every "Suite" block lists all of them, from any feature.
- Once fixed, `it.fails` becomes `it`; rule 3 allows that edit.
Evidence: storva, `/quest-forge workout-session`, 2026-12.
> Enforcement: agent-reviewed — Warden compares the suite's `it.fails`
> tests with the recorded acceptances; one without is blocking.

## Escaped regressions
When a regression is found after its feature was marked `done` (by the
developer, in production, or by a later run's suite), the agent that
finds it:
1. Adds a failing test that reproduces it (rule 4), then the fix.
2. Logs a `process-gaps/` entry naming which rule should have caught it
   and why it didn't.
