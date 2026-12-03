# Data Guild — Client-side persistence

> Annex of `guilds/data.md` (see its "Annexes" index). Read when: the
> Quest Brief rules out a backend, or says user data stays on the device.
> Applies to: web-app Quests only.
> Evidence for every rule: storva (2026-11/12, Dexie 4.4), one Quest so far.

## What replaces the server-side rules
For data kept on the device, this annex replaces these core rules:

| Core rule | On the device |
|---|---|
| Default database; ORM and migrations | "Storage engine and schema history" |
| Modeling conventions | "Modeling" (UUID `id` still applies) |
| Backup and retention | "Durability and backup" |
| Migrations in CI/CD | none; upgrade tests run in the normal suite |
| Dependency-aware healthcheck | none; `/api/health` stays the Monitoring Guild's |
| Connection string as a secret | none; there is no `DATABASE_URL` |

Using this annex because the Brief rules out a backend is not a
deviation and needs no ADR. Choosing another on-device engine is one.

## Storage engine and schema history
- IndexedDB through a versioned wrapper; Dexie is the default.
  `localStorage` is not a store for user records (no transactions, no
  schema versions).
- The declared version history is the migration history: append-only
  and forward-only. A shipped version block is never edited.
- Every version after the first has an upgrade test: seed data at `n`,
  open at `n + 1`, check the result (e.g. against `fake-indexeddb`).
- Prefer additive changes: after a rollback, older code may meet a newer
  database (Ops/Infra Guild, "Rollback").
> Enforcement: automated for the upgrade tests (they run in the blocking
> suite); agent-reviewed for "a shipped version is never edited" and for
> the engine choice.

## A database newer than the code
Older code never writes to, downgrades or deletes a newer database. It
blocks with a message asking the user to update.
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
  connection, e.g. site data cleared): move to a visible blocked or
  failed state and log it, instead of leaving screens loading forever.
> Enforcement: automated — tests cover the newer-database and `close`
> cases, in the blocking suite. Warden checks that they exist.

## Records that fail their schema on read
Records are validated on write and on import; one may still fail on
read. A failed read and a record that fails its schema are different
cases and are handled separately. For the second:
- Never delete or repair the record automatically.
- Show it explicitly, and never let it hide valid records or block a
  whole screen.
- Offer a discard that the user starts and confirms, by stored key.
- Log it once per app run, without its values.
> Enforcement: agent-reviewed — Warden, with a test for each screen that
> reads stored records.

## Modeling
- Store names follow the core table rule: plural `snake_case`.
- Record fields are camelCase: with no ORM mapping layer, the stored
  object is the TypeScript object (Code Style Guild naming).
- `createdAt` / `updatedAt` are set centrally in the data layer (e.g.
  Dexie `creating`/`updating` hooks), never by call sites, with an
  injected clock. An import keeps the timestamps it carries. Key-value
  device state needs none.
> Enforcement: agent-reviewed.

## Durability and backup
- Call `navigator.storage.persist()` at startup; if it is refused, the
  user sees a warning.
- The backup is a user-initiated JSON export and import. The file
  carries its own `schemaVersion`, independent of the database version.
- An import is validated first and runs in one transaction: it applies
  fully or changes nothing.
> Enforcement: agent-reviewed for the warning; automated for a test that
> an export followed by an import gives back the same data.
