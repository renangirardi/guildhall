# Testing/QA Guild — Test techniques

> Annex of `guilds/testing-qa.md` (see its "Annexes" index). Read when:
> writing or reviewing a test that involves the clock or local dates,
> async absence, browser APIs, storage failures, `next/navigation`, axe
> matchers, ordering, user-facing messages, or slow fixtures.
> Evidence: storva (2026-11/12) unless a rule names quest-ledger.

## Clock and local calendar
- Pure code takes `now` as a parameter.
- For code that reads the clock itself, fake only `Date`
  (`vi.useFakeTimers({ toFake: ["Date"] })`) and restore it in
  `afterEach`. Faking every timer breaks Testing Library, `user-event`
  and `fake-indexeddb`.
- Local-calendar logic is tested with instants built from local
  components, not from UTC strings.
- Time-zone and DST cases set `process.env.TZ` per test and restore it
  to the zone resolved before the change (`process.env.TZ ??
  Intl.DateTimeFormat().resolvedOptions().timeZone`), never by deleting
  `TZ`: on Windows a deleted `TZ` does not return to the system zone,
  and the next test runs in the wrong one. This needs `pool: "forks"`:
  in worker threads the variable does not change the time zone, so the
  test would prove nothing. Assert the offset once, so a wrong setup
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
raises its timeout in the file (`vi.setConfig({ testTimeout })`), with a
comment saying why — never in the global config, and never by changing an
assertion. Why: near the 5 s default these failed 1 run in 5
(quest-ledger).
> Enforcement: agent-reviewed.

## Browser effects in platform adapters
A platform adapter (a module wrapping a browser API) takes its browser
effects as parameters: reload, clock, the API object. Tests pass fakes,
and the wiring that can't be tested stays a few lines. Ordinary
components are not required to take effects as parameters.
> Enforcement: agent-reviewed.

## Storage failures
- To simulate one, fail the platform API (e.g. an `IDBObjectStore`
  method), not the wrapper's method.
- Assert the stub was called; then restore it and read the stored data.
- A test that holds a lock or transaction releases it in `afterEach`.
> Enforcement: agent-reviewed.

## Faking `next/navigation`
When more than one test file needs it, keep a single fake in `testing/`
(navigation spies, settable search params, a reset), loaded with
`vi.mock("next/navigation", () => import("<helper>"))` and reset in
`afterEach`.
> Enforcement: agent-reviewed.

## Axe in jsdom
jsdom cannot run axe's color-contrast rule, so a passing axe test says
nothing about contrast. Contrast is covered by the token pairs and
Lighthouse (UX/Frontend Guild, "Accessibility baseline").

Recipe (`vitest-axe` 0.1.0, checked 2026-12): its types target the
pre-1.0 `Vi` namespace. In `vitest.setup.ts`, call `expect.extend` with
`vitest-axe/matchers`, and augment the `Matchers` interface of module
`vitest` with `AxeMatchers`. Drop it when a release types itself.
> Enforcement: automated — the type check and the axe tests fail without
> a working setup.
