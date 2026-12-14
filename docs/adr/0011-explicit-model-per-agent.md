# ADR 0011: Explicit model per agent

## Status
Accepted — in progress (steps 2 to 5 done, 2026-12-14); not measured.

Confirmed by the developer in conversation, 2026-12-14.

## Context
No agent template in `templates/claude/agents/` declares `model:`, so
every subagent inherits the main session's model. A developer running
the session on Opus also runs Artificer and Sentinel on Opus, and they
use most of the tokens of a `/quest-forge` run (ADR 0010, Context).

ADR 0010 lowered how many tokens each agent reads and prints, and left
`model:` for Sentinel open as a cost question. Changing the model does
not lower tokens; it lowers what each token costs against the usage
limit. The two are complementary.

Claude Code already reads `model: opus | sonnet | haiku | inherit` from
a subagent's frontmatter, so applying a choice needs no CLI code; only
keeping a Quest's own choice across `update` does.

## Decision
Every agent declares its model explicitly; none inherits by accident.

| Agent         | Model    | Why                                                    |
| ------------- | -------- | ------------------------------------------------------ |
| Herald        | `opus`   | Product judgment; few calls; a wrong brief costs later |
| Loremaster    | `opus`   | Architecture; one call per Quest; hardest to reverse   |
| Warden        | `opus`   | Quality gate; a missed finding costs a fix cycle       |
| Artificer     | `sonnet` | Most tokens; work fully specified by the Feature Brief |
| Sentinel      | `sonnet` | Most tokens; tests follow the brief and Testing/QA     |
| Quartermaster | `sonnet` | Procedural; risky actions are human-confirmed anyway   |
| Scribe        | `sonnet` | Incremental doc edits for one deploy                   |

- **Main session** — the skills only route and present reports; the
  README recommends Sonnet for it. Not enforced: the developer picks it.
- **Guild rule** — AI/Agents Guild: every agent template declares
  `model:`, `automated (custom)` through `guildhall check`.
- **Per-Quest override** — a developer may need a different model for
  one agent in one Quest without `update` reverting it. It lives in
  `.claude/quest-manifest.json`, `modelOverrides` (agent id → model);
  `update` keeps it and, on every run, sets each agent's `model:` to its
  override or back to the template's. Chosen over keeping a local
  `model:` edit because the override is then visible in one place, and
  `update` can tell it from a stale file.
- **Changing the table** — a role moves up a model when its output
  repeatedly fails Warden review or a Checkpoint for reasons of judgment,
  not of missing input; it moves down only with evidence of no loss.

Steps: (2) this ADR; (3) Guild rule and check; (4) `model:` in the seven
templates; (5) per-Quest override; (7) spec and `guildhall check`.
Baseline and re-measurement (steps 1 and 6) are left out by the
developer's choice.

## Alternatives considered
- **Keep inheriting** — the cost depends on which model the developer
  happens to run the session on, not on the task.
- **Haiku for Scribe** — tempting, but no evidence yet; Sonnet first.
- **A separate fix-mode agent on another model** — frontmatter holds one
  model per file, so this needs a second agent; postponed until data.

## Consequences
- Artificer and Sentinel cost less per token; their output quality on
  Sonnet is unproven, and more Warden fix cycles could cancel the saving.
- A model alias in a template ties it to Claude Code's alias names.
- The saving is not measured by this ADR.
