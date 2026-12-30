# /quest-embark — Checkpoints and the progress file

> Reference file of `.claude/skills/quest-embark/SKILL.md`. Read when:
> on every invocation, before acting (how a Checkpoint pauses, and how
> to read, initialize, write and resume from `.quest-progress.json`).

## How a Checkpoint actually "pauses" — read this before anything else
There is no pause, callback, polling loop, or background process
anywhere in this flow. Every one of this skill's three Checkpoints —
after Herald, after Loremaster, after Artificer (AI/Agents Guild,
"Per-agent Checkpoints") — is nothing more than an instruction telling
you, the assistant, to present that agent's report and **end your
turn** — the same way any response ends. The "resume" happens because
the developer sends a new message (in this session or a future one), and
this skill's instructions (loaded fresh, or still active in context)
pick the flow back up. `.quest-progress.json` exists specifically so
that pickup works correctly even if the new message arrives in a session
that never saw the earlier turns — it is a plain state file on disk,
read and written like any other file, not a signal, event, or lock. Do
not build, suggest, or assume any additional mechanism for this — not
even a "lighter" one for the two Checkpoints this skill only recently
gained (after Herald, after Artificer). All three work identically.
The one variation is how you ask: through a question tool when there is
one, which waits for the answer in place of a new message (AI/Agents
Guild, annex `orchestrator-conduct.md`).

Herald's Vision Mode intake round (Product/Ideation Guild, "Vision Mode
intake") uses this exact same mechanism, one step earlier still — it is
not a Checkpoint (that term stays reserved for approving an agent's
*finished* work, per "Per-agent Checkpoints"), just the same "ask, then
end the turn" pattern applied to Herald's six questions *before* it
drafts anything. Treat it identically at the mechanism level: no pause
primitive, just ending the turn after asking and picking back up on the
developer's next message — but do not confuse it with Herald's own
Checkpoint immediately afterward, which reviews the Brief and backlog
Herald produces *once it has* drafted them.

## The progress file — `.quest-progress.json`
Lives at the Quest root, next to `docs/quest-brief.md`. Schema defined
by the AI/Agents Guild, "`.quest-progress.json` — schema for the
three-phase model" (see also "Per-agent Checkpoints") — read both in
full before writing this file for the first time. This skill only ever
touches the top-level `version`, `questType`, `updatedAt`, and
`foundation` fields; it never writes to `features` or `deploys`
(initialized empty, and only ever appended to by `/quest-forge` and
`/quest-ship` respectively).

On a brand-new Quest, initialize:
```json
{
  "version": "3.0",
  "questType": null,
  "updatedAt": "<now, ISO 8601>",
  "foundation": {
    "status": "in-progress",
    "steps": {
      "herald": { "status": "pending", "checkpoint": "pending" },
      "loremaster": { "status": "pending", "checkpoint": "pending" },
      "artificer": { "status": "pending", "checkpoint": "pending" }
    }
  },
  "features": [],
  "deploys": []
}
```
Fill in `questType` as soon as Herald's Quest Brief exists (its `Type`
field is the source of truth — cache it here for convenience, per the
AI/Agents Guild's rule that `docs/quest-brief.md` remains authoritative
if the two ever disagree). As each agent finishes, set its
`steps.<agent>.status` to `done` and present its Checkpoint; only set
`steps.<agent>.checkpoint` to `approved` once the developer actually
approves that specific Checkpoint — never earlier, never for an agent
that hasn't run yet. On that approval, any `Proposed` ADR the agent
wrote becomes `Accepted` with its confirmation line (Documentation
Guild, "ADR format"). Set `foundation.status` to `done` and
`foundation.completedAt` to now only once **all three** entries in
`foundation.steps` read `{ "status": "done", "checkpoint": "approved" }`
— that's Artificer's Checkpoint, not Artificer merely finishing.

## Resuming — what to do on every invocation, before anything else
1. Look for `.quest-progress.json` at the Quest root.
2. **Missing, but the project already has source code**, or a `version`
   other than `"3.0"`, or `foundation.origin` is `"adopt"` → stop and point
   to `/quest-adopt`; this skill would scaffold over that code.
   **Missing, no source code** → this is a new Quest. If the invocation included an
   idea, that's Herald's input; proceed to Herald below and create the
   progress file as you go. If no idea was given and nothing in the
   conversation supplies one, ask for it — don't invent a starting
   point.
3. **Present, `foundation.status` already `done`** → the foundation is
   complete (which, per the schema above, already means every step's
   Checkpoint was approved). Say so plainly and point the developer at
   `/quest-forge <feature>` or `/quest-ship` instead of re-running this
   skill — do not silently redo Herald's Brief, Loremaster's design, or
   Artificer's scaffold without the developer explicitly asking to
   revisit them.
4. **Present, `foundation.status` not yet `done`** → find the first
   entry in `foundation.steps` (in order: `herald`, `loremaster`,
   `artificer`) that isn't `{ "status": "done", "checkpoint": "approved"
   }`, and resume exactly there:
   - `status: "pending"` → that agent hasn't run yet; delegate to it.
   - `status: "done"`, `checkpoint: "pending"` → that agent already
     finished and is waiting on its own Checkpoint. Re-read its output
     fresh (`docs/quest-brief.md` and/or `docs/feature-backlog.md` for
     Herald, `docs/architecture.md` for Loremaster, the scaffold's own
     summary for Artificer) and present it again rather than assuming
     the developer already saw it in a session your context doesn't
     actually share — a `/clear` or a new session means their context
     was wiped too, even if yours technically wasn't. End your turn.
   The same caution applies one step earlier than Herald's own
   Checkpoint: if `docs/quest-brief.md` doesn't exist yet and your
   current context doesn't already contain Herald's six-point intake
   questions and the developer's answers to them (e.g. this is a fresh
   session resuming mid-intake), delegate to Herald and have it
   (re-)ask the intake round rather than guessing that the developer's
   next message answers questions it never actually saw asked in this
   context.
