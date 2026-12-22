# Testing/QA Guild — Test techniques

> Annex of `guilds/testing-qa.md` (see its "Annexes" index). Read when:
> writing or reviewing a test that involves the clock or local dates,
> async absence, platform APIs, storage failures, ordering, user-facing
> messages, or slow fixtures. Recipes for the stack's own tools are in its
> profile, indexed in `guilds/stack/test.md`.
> Evidence: storva (2026-11/12) unless a rule names quest-ledger.

## Clock and local calendar
- Pure code takes `now` as a parameter.
- For code that reads the clock itself, fake only the current date, not
  every timer, and restore it after each test.
- Local-calendar logic is tested with instants built from local
  components, not from UTC strings.
- Time-zone and DST cases set the zone per test and restore the original
  one after it. Assert the offset once, so a setup that changes nothing
  fails.
> Enforcement: agent-reviewed.

## Asserting that something is absent
Wait for a positive signal that the async work finished before asserting
absence: seed the data before mounting and wait for the ready state, or
assert at the hook or function level. Never use a fixed sleep.
> Enforcement: agent-reviewed.

## Order and tie-break tests
An order or tie-break test feeds its records in a different order from
the expected output, or asserts the same result for a reversed input.
Why: a fixture already in the expected order let a removed tie-break
pass (quest-ledger, mutation test).
> Enforcement: agent-reviewed.

## User-facing messages
A test that finds a status or error message matches its full text, not a
fragment or loose regex a sibling message could also match. Why: a new
notice worded like an existing one turns that one's tests into false
passes (quest-ledger).
> Enforcement: agent-reviewed.

## Slow fixtures
A test file that builds slow fixtures (git repositories, subprocesses)
raises its timeout in the file, with a comment saying why — never in the
global config, and never by changing an assertion. Why: near the default
timeout these failed 1 run in 5 (quest-ledger).
> Enforcement: agent-reviewed.

## Effects in platform adapters
A platform adapter (a module wrapping a platform API) takes its effects
as parameters: reload, clock, the API object. Tests pass fakes,
and the wiring that can't be tested stays a few lines. Ordinary
components are not required to take effects as parameters.
> Enforcement: agent-reviewed.

## Storage failures
- To simulate one, fail the platform API, not the wrapper's method.
- Assert the stub was called; then restore it and read the stored data.
- A test that holds a lock or transaction releases it in `afterEach`.
> Enforcement: agent-reviewed.
