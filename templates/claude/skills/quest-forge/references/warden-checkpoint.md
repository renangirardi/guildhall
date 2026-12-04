# /quest-forge — Warden Checkpoint outcomes

> Reference file of `.claude/skills/quest-forge/SKILL.md`. Read when:
> handling the developer's reply at the Warden Checkpoint.

On the developer's next message after the Warden Checkpoint, exactly one of:
- **Warden's review was clean, and the developer approves** → set
  `steps.warden.checkpoint` to `approved`, and proceed to "Record
  completion" below in the same reply.
- **Warden flagged something, and the developer wants it fixed** → set
  `steps.warden.checkpoint` to `approved` (the developer has reviewed
  and agreed with the finding — this Checkpoint's job is done; the fix
  itself is new work), reset `steps.artificer`, `steps.sentinel`, and
  `steps.warden` to `{ "status": "pending", "checkpoint": "pending" }`
  (Warden included — it hasn't re-reviewed anything yet), write the
  findings to fix as `fixFindings` (replacing any earlier list), write the
  progress file, and re-enter the cycle at Artificer (fix mode) → its own
  Checkpoint → Sentinel (fix mode) → its own Checkpoint → Warden
  (re-review) → its own Checkpoint — same fix-cycle discipline the
  retired `/quest-flow` skill used at its step-9 Checkpoint, now with a
  human Checkpoint after every step of the retry too, not just the first
  pass (AI/Agents Guild, "Per-agent Checkpoints": "each step's own
  state, not a retry history" — these resets overwrite the prior pass's
  recorded state rather than appending a new one).
- **The developer explicitly accepts a flagged item as-is** (never a
  regression: fix it, or change the Feature Brief) → state that
  explicitly in the progress file's note (or equivalent), set
  `steps.warden.checkpoint` to `approved`, and proceed to "Record
  completion" below — an accepted flag is not the same as a fix, and
  does not re-enter the cycle.

In both outcomes that set the Checkpoint to `approved` without a fix,
remove `fixFindings` from the feature entry.
