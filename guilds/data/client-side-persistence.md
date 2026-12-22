# Data Guild — Client-side persistence

> Annex of `guilds/data.md` (see its "Annexes" index). Read when: the
> Quest Brief rules out a backend, or says user data stays on the device.
> The engine and its API are in the stack profile, indexed in
> `guilds/stack/build.md`.
> Evidence for every rule: storva (2026-11/12), one Quest so far.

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
- A store with transactions and schema versions, named by the stack
  profile. A plain key-value store is not a store for user records.
- The declared version history is the migration history: append-only
  and forward-only. A shipped version block is never edited.
- Every version after the first has an upgrade test: seed data at `n`,
  open at `n + 1`, check the result.
- Prefer additive changes: after a rollback, older code may meet a newer
  database (Ops/Infra Guild, "Rollback").
> Enforcement: automated for the upgrade tests (they run in the blocking
> suite); agent-reviewed for "a shipped version is never edited" and for
> the engine choice.

## A database newer than the code
Older code never writes to, downgrades or deletes a newer database. It
blocks with a message asking the user to update.
- Compare versions explicitly, before opening where the engine allows it
  and after. Do not rely on the engine's own error.
- Every path that does not end in an open database closes it for good, so
  no later query reopens it and writes.
- When the platform closes the connection (e.g. app data cleared), move to
  a visible blocked or failed state and log it, instead of leaving
  screens loading forever.
> Enforcement: automated — tests cover the newer-database and
> closed-connection cases, in the blocking suite. Warden checks that they
> exist.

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
- `createdAt` / `updatedAt` are set centrally in the data layer, never
  by call sites, with an injected clock. An import keeps the timestamps
  it carries. Key-value device state needs none.
> Enforcement: agent-reviewed.

## Durability and backup
- Where the platform may evict app data, ask for durable storage at
  startup; if it is refused, the user sees a warning.
- The backup is a user-initiated JSON export and import. The file
  carries its own `schemaVersion`, independent of the database version.
- An import is validated first and runs in one transaction: it applies
  fully or changes nothing.
> Enforcement: agent-reviewed for the warning; automated for a test that
> an export followed by an import gives back the same data.
