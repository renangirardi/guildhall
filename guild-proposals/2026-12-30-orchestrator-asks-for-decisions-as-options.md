## Proposal: The orchestrator behaves the same in every Quest

**Guild**: AI/Agents — annex `orchestration.md`, "Per-agent
Checkpoints", and the four skills in `templates/claude/skills/`.

**Context**: The developer sees the orchestrating session (the one
running a skill, not the subagents) behave differently from Quest to
Quest, after `/quest-embark` and after `/quest-adopt` alike. Today the
rules say when it stops ("present the report and end your turn") but not
how it asks: no Guild or skill mentions options, a question card or a
numbered choice for a decision, so each session improvises.

**Proposed rule**: Whenever the orchestrator needs a decision from the
developer, it presents the options to choose from, never only an open
question:
- with a question tool available (e.g. Claude Code's question cards in
  the desktop app), it uses that tool;
- anywhere else, it writes a numbered list the developer answers with a
  number.
This covers Checkpoints, deviations, scope choices and confirmation
gates. Questions with no closed set of answers (Herald's intake) stay
open. Progress is saved before asking, silence is still never approval,
and a free-text answer is always accepted.

**Evidence**: developer request, 2026-12-30, from using guildhall across
their Quests.

**Generalization test**: Every Quest is run by an orchestrating session
that stops for decisions, whatever its type or stack.

**Status**: open — the options rule was requested by the developer as a
rule; which other behaviors to fix in the same change is being decided.
