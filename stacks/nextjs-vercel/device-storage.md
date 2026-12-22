# Stack profile: Next.js on Vercel — Device storage

> Read when: user data stays on the device (Data Guild, annex
> `client-side-persistence.md`, which holds the rules).
> Evidence: storva (2026-11/12, Dexie 4.4), one Quest so far.

## Engine
- IndexedDB through a versioned wrapper; Dexie is the default.
  `localStorage` is not a store for user records (no transactions, no
  schema versions).
- Upgrade tests run against `fake-indexeddb`.
- `createdAt`/`updatedAt` are set in Dexie `creating`/`updating` hooks.
- Call `navigator.storage.persist()` at startup.

## A database newer than the code
- Do not rely on `VersionError`: Dexie 4 catches it, reopens at the
  installed version, and may patch in missing stores or indexes.
- Compare versions explicitly: `indexedDB.databases()` before opening,
  and the opened connection's version (`backendDB().version`) after.
  Dexie's `version(n)` is native version `n * 10`.
- Every path that does not end in an open database, including the check
  before opening, closes with `close({ disableAutoOpen: true })`.
  Otherwise the next query reopens the database and may write.
- Known limit: without `indexedDB.databases()` only the second check
  runs, and it cannot prevent the schema patch. A Quest that targets
  such a browser says so in its architecture.
- Besides `versionchange`, handle `close` (the browser closed the
  connection, e.g. site data cleared).
> Enforcement: automated — tests cover the newer-database and `close`
> cases, in the blocking suite. Warden checks that they exist.
