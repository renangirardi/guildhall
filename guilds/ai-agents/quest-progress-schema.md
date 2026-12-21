# AI/Agents Guild — `.quest-progress.json` schema

> Annex of `guilds/ai-agents.md` (see its "Annexes" index). Read when:
> reading or writing `.quest-progress.json`.
> A section cited as "above" or "below" may live in `guilds/ai-agents.md` or
> another annex; its "Annexes" index says where.

## `.quest-progress.json` — schema for the three-phase model
Replaces the single linear `steps` map the retired `/quest-flow` skill
used. Three top-level sections, matching the three skills' own
cardinality — one runs once, one grows per feature, one grows per
deploy — and, since "Per-agent Checkpoints" (`orchestration.md`), each of those three
also carries a `steps` object of its own tracking every named agent that
phase/feature/deploy involves, individually:

```json
{
  "version": "3.0",
  "questType": "web-app",
  "updatedAt": "2026-08-30T00:00:00Z",
  "foundation": {
    "status": "done",
    "steps": {
      "herald": { "status": "done", "checkpoint": "approved" },
      "loremaster": { "status": "done", "checkpoint": "approved" },
      "artificer": { "status": "done", "checkpoint": "approved" }
    },
    "completedAt": "2026-08-20T00:00:00Z"
  },
  "features": [
    {
      "slug": "user-auth",
      "brief": "docs/features/user-auth.md",
      "status": "done",
      "forgedAt": "2026-08-22T00:00:00Z",
      "steps": {
        "herald": { "status": "done", "checkpoint": "approved" },
        "artificer": { "status": "done", "checkpoint": "approved" },
        "sentinel": { "status": "done", "checkpoint": "approved" },
        "warden": { "status": "done", "checkpoint": "approved" }
      }
    },
    {
      "slug": "password-reset",
      "brief": "docs/features/password-reset.md",
      "status": "in-progress",
      "forgedAt": "2026-08-24T00:00:00Z",
      "baseline": {
        "recordedAt": "2026-08-24T00:00:00Z",
        "passing": 42,
        "failing": []
      },
      "steps": {
        "herald": { "status": "done", "checkpoint": "approved" },
        "artificer": { "status": "done", "checkpoint": "approved" },
        "sentinel": { "status": "in-progress", "checkpoint": "pending" },
        "warden": { "status": "pending", "checkpoint": "pending" }
      }
    }
  ],
  "deploys": [
    {
      "deployedAt": "2026-08-23T00:00:00Z",
      "checkpoint": "approved",
      "steps": {
        "quartermaster": { "status": "done", "checkpoint": "approved" },
        "scribe": { "status": "done", "checkpoint": "approved" }
      },
      "commit": "3f2a9c1",
      "featuresIncluded": ["user-auth"],
      "note": "first ship — password-reset not yet forged at this point"
    }
  ]
}
```

- **`foundation`** — written once, by `/quest-embark`. Overall `status`
  follows the same `pending` / `in-progress` / `done` vocabulary the
  retired `steps` map used, and only reaches `done` once every entry in
  `foundation.steps` reaches `{ "status": "done", "checkpoint":
  "approved" }` (Per-agent Checkpoints, above) — `artificer` included,
  since its scaffold's own Checkpoint is what actually closes out the
  phase now, not the agent merely finishing.
- **`features`** — an array, one entry appended per `/quest-forge
  <feature>` invocation, never removed or overwritten by a later run
  against a different feature. `slug` matches the feature's
  `docs/features/<slug>.md` filename (Herald decides the slug when it
  writes that Brief — see "Standard agent output locations", `output-locations.md`).
  `status` tracks that one feature's own implementation/test/review
  cycle, independent of every other entry in the array, and — same rule
  as `foundation` — only reaches `done` once every entry in that
  feature's own `steps` reaches `{ "status": "done", "checkpoint":
  "approved" }`.
- **`features[].baseline`** — written by `/quest-forge` before Herald
  runs: the full suite's result at that moment (`passing` count, ids of
  `failing` tests). Never rewritten by a later pass of the same run, except after
  characterization tests are approved; a
  test passing here and failing later is a regression (Testing/QA Guild,
  "Regression prevention").
- **A `/quest-forge` paused before Herald's Checkpoint** (e.g. so an
  upgrade can run) has no paused state: remove its `features[]` entry
  and set its backlog entry back to `planned`. A draft Brief may stay in
  `docs/features/`, marked as a draft at its top; Herald treats it as
  input, not as approved. Resuming is a new `/quest-forge`, so the
  baseline is recorded again before Herald (storva).
- **`features[].characterization`** — optional `{ status, checkpoint }`,
  like a `steps` entry; only in an adopted project (Testing/QA Guild,
  "Characterizing untested code").
- **`features[].note`** — optional free text: what the developer
  explicitly accepted at a Checkpoint (a flagged finding as-is, a known
  defect — Testing/QA Guild, "Known defects").
- **`features[].fixFindings`** — optional array, written at a Warden
  Checkpoint where the developer asks for a fix: the findings to fix, each
  `{ file, rule, guild, summary }`. Its presence puts Artificer and
  Sentinel in fix mode; removed when the Warden Checkpoint is approved
  without a new fix (ADR 0010).
- **`foundation.origin`** — optional: `"embark"` (default) or `"adopt"`.
  A foundation made by `/quest-adopt` also has `steps.warden`, and
  reaches `done` by the same rule. Pre-existing behavior is only in the
  backlog, never in `features`.
- **`upgrades`** — optional array, one entry per `/quest-adopt` run on a
  Quest whose foundation is `done`: `startedAt`, `completedAt`, `from` and
  `to` (each `{ guildhallVersion, agentTemplatesVersion }`; `from` is
  `null` when the previous lock can't be recovered from git), `status`,
  and `steps` of `loremaster`, `artificer` and `warden`. Only the last
  entry may be unfinished.
- A file with another `version` is never edited: `/quest-adopt` renames it
  to `.quest-progress.v<version>.json` and starts a new one.
- **`deploys`** — an array, one entry appended per `/quest-ship`
  invocation. Top-level `checkpoint` is the pre-deploy *scope* Checkpoint
  — approving which features go in *before* Quartermaster acts — kept
  distinct from the two per-agent Checkpoints inside `steps`, which
  approve Quartermaster's and Scribe's completed work *after* each runs.
  `featuresIncluded` records which `features[].slug` values were part of
  *that* deploy — since `/quest-ship` runs on demand rather than waiting
  for the full backlog, this is the only record of which features
  actually shipped together in a given release, and it does not
  retroactively include features forged after that deploy already ran.
  It is empty when a ship carries only other app changes (dependency
  updates, fixes). `commit` is the `main` commit production serves after
  that ship; the next `/quest-ship` compares `main` against it.
- **Every `steps.<agent>` entry** — `{ "status": "pending" | "in-
  progress" | "done", "checkpoint": "pending" | "approved" }`. Reflects
  that agent's most recent pass only, not a history of every attempt —
  see "Per-agent Checkpoints" (`orchestration.md`) for why a fix-retry cycle overwrites
  rather than appends. `checkpoint` follows the same rule the retired
  schema already had for its one `checkpoint` field: never `approved`
  except by an explicit developer confirmation, never inferred from
  silence or from the developer moving on to another topic.
> Enforcement: agent-reviewed — matches the enforcement posture the
> retired schema's own rules carried; no script currently validates this
> file's shape against the schema above.
