# ADR 0017: One conduct for the orchestrating session

## Status
Accepted — implemented 2026-12-30 (guildhallVersion 0.1.59,
agentTemplatesVersion 0.1.30).

Requested by the developer in conversation, 2026-12-30, who also chose
its scope: options, Checkpoint format and commits.

## Context
The developer saw the session that runs the skills behave differently
from Quest to Quest, after `/quest-embark` and `/quest-adopt` alike. The
skills said when to stop, not how to ask; each Checkpoint listed its own
content with no common shape; and only `/quest-adopt` said when to
commit. Each session filled those gaps its own way.

## Decision
A new AI/Agents annex, `orchestrator-conduct.md`, which all four skills
read on every invocation:
1. **Decisions are asked as options** — with the question tool when there
   is one, else a numbered list. Free text is always accepted; intake
   questions stay open.
2. **One Checkpoint format** — the same parts, in the same order.
3. **Commits, pushes and pull requests** only when the developer chooses
   an option that names them. Merging stays with the developer.

## Alternatives considered
- **Repeat the rules in each skill** — four copies that drift apart, in
  files already near their size limit.
- **A `CLAUDE.md` installed in each Quest** — would also cover work
  outside the skills, but the CLI would have to edit a file the developer
  owns. Revisit if the difference persists outside the skills.
- **A hook that enforces it** — whether a message asks for a decision is
  a judgment a script can't make.

## Consequences
- One more file read per skill run (under 100 lines).
- The rules apply while a skill runs, not in free conversation.
- Existing Quests get this at their next `guildhall update`.
- Not yet seen running in a Quest.
