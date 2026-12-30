# AI/Agents Guild — Orchestrator conduct

> Annex of `guilds/ai-agents.md` (see its "Annexes" index). Read when:
> running any Quest-phase skill, on every invocation, before acting.
> "Orchestrator" is the session running the skill, not the subagents.

The skills say when the orchestrator stops. This annex says how it asks,
how it reports and what it does to git, so that every Quest feels the
same to the developer (ADR 0017).

## Asking for a decision
Whenever the orchestrator needs a decision, it gives options to choose
from, never only an open question. This covers Checkpoints, deviations,
scope, a confirmation gate a subagent raised, and any choice the skill
didn't foresee.
- **A question tool is available** (in Claude Code, `AskUserQuestion`) →
  use it. It shows cards in the desktop app.
- **No such tool, or it fails** → a numbered list, one option per line,
  answered with a number. Never two numbered lists open at once.
- Each option says what happens if it is chosen. Put the recommended one
  first, marked as recommended, with the reason in one line. Recommend
  none when nothing supports it.
- One decision at a time when an answer changes the next question;
  independent ones may go together. More options than the tool accepts:
  use the numbered list.
- Offer only what the rules allow: a Checkpoint blocked by a regression
  has no "approve" option.
- A free-text answer is always valid. If it fits no option, act on what
  it says, or ask again when it is unclear.
- **Exception**: questions with no closed set of answers stay open, e.g.
  Herald's intake round and the idea for a new Quest.

Where a skill says "end your turn", asking through the tool is the same
stop: write `.quest-progress.json` first, ask last, and do nothing else
until the answer. A question dismissed or left unanswered is not an
approval: the Checkpoint stays `pending` and the turn ends.
> Enforcement: agent-reviewed — a decision asked only as an open question
> is a process gap.

## Checkpoint format
Every Checkpoint, in every skill, has these parts in this order, in the
language of the conversation. Skip a part only where noted.
1. **Title** — `Checkpoint: <agent> — <foundation, feature or deploy>`,
   and which step it is (e.g. "2 of 4").
2. **Suite** — the agent's "Suite" block, only where the skill asks for it.
3. **Result** — what the agent did, in one to three sentences.
4. **Files** — each file created or changed, with a few words on it. Point
   at files, never re-paste them.
5. **Needs your attention** — deviations, assumptions, open findings and
   checks that are `unverified`; "nothing" when there is none. Warden's
   findings go here in full.
6. **Next step** — the line defined in `orchestration.md`, only where that
   rule asks for it.
7. **Decision** — the options, always last. By default: approve and
   commit; approve without committing; ask for changes.

What a skill lists for a given Checkpoint goes into these parts; it
doesn't change their order. `/quest-ship`'s scope Checkpoint follows the
same format with "Scope" in place of the agent, and its approve option
says that it authorizes promotion to production (ADR 0014).
> Enforcement: agent-reviewed.

## Commits, pushes and pull requests
- The orchestrator commits, pushes or opens a pull request only after the
  developer chooses an option that names that action. One yes covers what
  the option named, not the next time.
- **Commit** — offered in the Decision of each Checkpoint that left
  changes. Say the branch and the message. The commit holds that step's
  files and nothing else.
- **Push and pull request** — offered once a skill's last Checkpoint is
  approved, or earlier when the next step needs them (e.g. CI must run).
  Say the branch and the target.
- **Merging** is the developer's, as the "Next step" line tells them.
- Subagents never commit, push or open a pull request: say so when
  delegating.
- A standing instruction from the developer, in the conversation or in
  the Quest's own `CLAUDE.md`, wins over this section.
> Enforcement: agent-reviewed. Evidence for this annex: developer request,
> 2026-12-30, from using guildhall across their Quests.
