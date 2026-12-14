# ADR 0012: One file per proposal and per process gap

## Status
Accepted — implemented 2026-12-14 (guildhallVersion 0.1.43,
agentTemplatesVersion 0.1.21, CLI 0.11.0); guildhall's own log migrated.
Spec and README still to update.

Confirmed by the developer in conversation, 2026-12-14.

## Context
`guild-proposals.md` and `process-gaps.md` are single files at a Quest's
root with a 200-line limit on active entries (ADR 0008). The only way to
free room is to archive resolved entries, which needs a human review.
In real Quests agents log entries faster than the developer reviews
them, so the file hits its limit and `guildhall check` blocks for a
reason unrelated to the work being done.

## Decision
Both logs become a folder with an index and one file per entry:

```
guild-proposals/
  README.md                    index: rules, entry format, open entries
  YYYY-MM-DD-short-title.md    one proposal
  archive/YYYY-MM-DD-...md     resolved entries
process-gaps/                  same layout
```

- **Entry** — spec section 6 format (process gaps: their own format)
  plus `**Status**`. Name is the logging date plus a slug of the title;
  on a clash, a `-2` suffix.
- **Index** — one line per open entry:
  `- [Title](file.md) — <Guild> — <Quest, date>`. The agent that writes
  an entry adds its line in the same step.
- **Resolving** — the file moves to `archive/` and its line leaves the
  index. `archive/` is not read by default and has no limit.
- **Limits** — `README.md` 200 lines (200 open entries), each entry 80.
  Accumulation no longer blocks `check`; only an oversized entry does.
- **Migration** — `guildhall update` splits a legacy file by `## ` into
  one file per entry (all open), builds the index and moves the legacy
  archive file to `archive/legacy.md`; the legacy file is removed only
  after everything is written. guildhall's own logs migrate the same way.

Steps: (1) this ADR; (2) AI/Agents Guild and cross-references;
(3) templates; (4) CLI `init`, `check`, `review-proposals`, `update`
migration; (5) migrate guildhall's own logs; (6) spec and README.

## Alternatives considered
- **Roll over to a new numbered file when one fills** — the agent must
  count lines before writing, which is where it errs most; archiving
  means cutting an entry out of the middle of a file; two agents still
  write to the same file.
- **Raise the limit** — postpones the block and makes every read of the
  log more expensive.

## Consequences
- An agent reads the index, not every entry, to see what is open.
- The index is a second place to keep in sync; a missing or stale line
  is an agent-reviewed error, not caught by `check`.
- `review-proposals` and every reference to the old file names change.
