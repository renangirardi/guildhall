# Stack profile: Next.js on Vercel — Test recipes

> Read when: writing or reviewing a test that involves the clock or time
> zones, IndexedDB, `next/navigation`, axe matchers, effect cleanup or
> slow fixtures. The rules they serve: Testing/QA Guild, annex
> `test-techniques.md`.
> Evidence: storva (2026-11/12) unless a recipe names quest-ledger.

## Clock and time zones
- Fake only `Date`: `vi.useFakeTimers({ toFake: ["Date"] })`, restored in
  `afterEach`. Faking every timer breaks Testing Library, `user-event`
  and `fake-indexeddb`.
- Set `process.env.TZ` per test and restore it to the zone resolved
  before the change (`process.env.TZ ??
  Intl.DateTimeFormat().resolvedOptions().timeZone`), never by deleting
  `TZ`: on Windows a deleted `TZ` does not return to the system zone, and
  the next test runs in the wrong one.
- This needs `pool: "forks"`: in worker threads the variable does not
  change the time zone, so the test would prove nothing.
> Enforcement: agent-reviewed.

## IndexedDB failures
Fail an `IDBObjectStore` method, not the wrapper's method.
> Enforcement: agent-reviewed.

## Faking `next/navigation`
When more than one test file needs it, keep a single fake in `testing/`
(navigation spies, settable search params, a reset), loaded with
`vi.mock("next/navigation", () => import("<helper>"))` and reset in
`afterEach`.
> Enforcement: agent-reviewed.

## Effect cleanup
A test that asserts on an effect's cleanup after an unmount or a
`waitFor` flushes first (`await act(async () => {})`): `waitFor` and
`findBy*` resolve on a DOM change, before React runs passive effects (a
failure about 1 run in 25).
> Enforcement: agent-reviewed.

## Slow fixtures
Raise the timeout in the file with `vi.setConfig({ testTimeout })`. Near
the 5 s default these failed 1 run in 5 (quest-ledger).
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
