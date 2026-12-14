# /quest-forge — Feature argument and ending the turn

> Reference file of `.claude/skills/quest-forge/SKILL.md`. Read when:
> resolving which feature was asked for, or ending a turn at a
> Checkpoint.

## Resolving the feature argument
This skill's argument is a feature name or slug. Resolve it, in order:
1. If `docs/feature-backlog.md` has an entry whose slug or name
   matches, use that entry — this is the common case.
2. If the developer's argument names something not in the backlog,
   that's an explicitly supported path, not an error (Product/Ideation
   Guild, "Herald's two modes" — "a developer describing a brand new
   feature at `/quest-forge` invocation time ... is an expected and
   supported path"). Herald adds it to the backlog as part of writing
   its Feature Brief, below.
3. If the argument is ambiguous (matches multiple backlog entries, or
   is too vague to identify a single feature), ask the developer to
   clarify before delegating to Herald — don't guess which one was
   meant.
4. If Herald returns a split proposal instead of a Feature Brief
   (Product/Ideation Guild, "Feature size: one Artificer pass"), present
   the slices and end the turn; write no `features[]` entry yet. On the
   developer's reply (approved, edited, or "keep it whole"), delegate to
   Herald again with that answer and the split proposal it approved,
   verbatim — a fresh Herald has no memory of its own earlier report.
   It acts as that Guild section says.
   The slice it writes becomes this run's feature and slug.

## Ending the turn
This skill introduces no new pause *mechanism* (AI/Agents Guild,
"Orchestration model — three Quest-phase skills") — every Checkpoint
above is the same "present, then end the turn" pattern — but it now
applies after each of the four agents (and after each pass through the
fix-retry cycle), not once at the very end. When a Checkpoint is
approved, any `Proposed` ADR that agent wrote becomes `Accepted` with
its confirmation line (Documentation Guild, "ADR format"); run
`guildhall check .` on it afterwards — the line can push it over 100
characters.
Resuming mid-feature (e.g. if Artificer's implementation spans multiple sessions, or a Checkpoint
is still pending) follows the same "Resuming" discipline `/quest-embark`
uses: re-read `.quest-progress.json`, find this feature's entry, locate
the first `steps.<agent>` that isn't `{ "status": "done", "checkpoint":
"approved" }`, and continue exactly there — delegating to that agent if
its `status` is still `pending`, or re-presenting its already-finished
output fresh (per `/quest-embark`'s same "a `/clear` or a new session
wipes the developer's context too" caution) if its `status` is `done`
but its `checkpoint` is still `pending` — rather than re-deriving what's
left from conversation memory.
