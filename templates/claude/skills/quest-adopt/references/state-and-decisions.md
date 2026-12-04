# /quest-adopt — State and decisions

> Reference file of `.claude/skills/quest-adopt/SKILL.md`. Read when: on
> every invocation, before acting.

## Choosing the mode
Read `.quest-progress.json` and take the first that applies:
1. `foundation.origin` is `"adopt"` and its `status` is not `done` →
   resume that adoption.
2. The last `upgrades` entry is not `done` → resume that upgrade.
3. `version` is `"3.0"` and `foundation.status` is `done` → new upgrade. If
   the last entry's `to` equals the lock's versions, say the Quest is
   already there and ask before running again.
4. `version` is `"3.0"` and `foundation` was started by `/quest-embark` but
   is not `done` → stop: finish it with `/quest-embark`.
5. Another `version` → rename the file to
   `.quest-progress.v<version>.json`, never edit it, and start an adoption.
   It and the old docs are evidence for Herald and Loremaster.
6. No file → new adoption.

State the mode and why before delegating anything.

## What this skill writes
Schema: AI/Agents Guild, annex `quest-progress-schema.md`. It writes only
`version`, `questType` (from `.guildhall-lock.json`), `updatedAt`,
`foundation` (adoption) and `upgrades` (upgrade); `features` and `deploys`
start empty in an adoption and are never touched in an upgrade.

Adoption starts with:
```json
"foundation": {
  "origin": "adopt",
  "status": "in-progress",
  "steps": {
    "herald": { "status": "pending", "checkpoint": "pending" },
    "loremaster": { "status": "pending", "checkpoint": "pending" },
    "artificer": { "status": "pending", "checkpoint": "pending" },
    "warden": { "status": "pending", "checkpoint": "pending" }
  }
}
```
An upgrade appends to `upgrades` an entry with the same steps minus
`herald`, plus `startedAt`, `from` and `to`. `to` is the lock's versions.
`from` is the previous entry's `to`, or else the versions in the lock's
previous commit (`git log -p -- .guildhall-lock.json`), or `null`.

## Resuming
Find the first step that is not `done` and `approved`. `pending`: delegate
it. `done` with a pending Checkpoint: re-read its output and present it
again. Uncommitted changes are expected on a resume; if some are not from
this run, ask. The suite results from before any change are in
`docs/conformance.md`, "Before".

## `docs/conformance.md`
Written before the first Checkpoint, starting with "Before", and fresh by
each run (the previous one is in git). It keeps, with their notes, every
row of the previous one that is not done: "backlog" until its entry is
done, "tooling", "baseline" and "accept". Rows already done drop out.
At most 150 lines.
```markdown
# Conformance

> /quest-adopt, <adoption | upgrade>, <date>. Guilds <version>.

## Before
Suite: <counts | no tests>. Type check: <result>. Build: <result>.

## Deviations
| # | Guild rule | Where | Found by | Decision |
|---|---|---|---|---|
| 1 | Architecture, "Separation of concerns" | `app/cart/page.tsx` | Loremaster | backlog |
```
Group similar cases in one row. What the violation baseline covers is one
row per rule with its count. In an upgrade, list only rules that are new
or changed since `from` (each Guild's `changelog.md`), and old ones still
broken with no recorded decision.

## Deciding a deviation
The developer decides each row; propose one and say why.
- **fix now** — docs, config and tooling; and what the baseline never
  accepts (Code Style Guild, annex `violation-baseline.md`). Source code
  is changed only for the latter, with a failing test first and the full
  suite after.
- **backlog** — any other source or test change. It becomes a backlog entry and
  is done by `/quest-forge`, with its gates.
- **tooling** — CI, hooks, scripts or config that is not done now. Not a
  feature, so it is not put in the backlog: it stays in
  `docs/conformance.md` and is done outside `/quest-forge`, in a pull
  request of its own that Warden reviews, with a Checkpoint before merge;
  the row is then marked done.
- **accept** — stays as it is. A deviation of design or code is recorded
  in an ADR by the agent that found it (Artificer, for Warden's); one
  about a record (wording, a missing line) keeps its reason in the row's
  note. Rules that provide their own exception, such as Monitoring's for
  analytics, need no ADR.
- **baseline** — only what that annex allows.
- **closed** — the rule changed and the project now meets it, or it no
  longer applies. The note says which.

A secret found in the code is always "fix now", and the developer rotates
it: removing it from the code or from git does not undo the leak.
`high`/`critical` vulnerabilities and failing tests may go to the backlog
only with the developer's explicit choice, and keep blocking
`/quest-ship`.
