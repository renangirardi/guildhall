# ADR 0010: Lower token use in `/quest-forge`

## Status
Accepted — in progress (steps 2 to 5 done, 2026-12-04); not measured.

Confirmed by the developer in conversation, 2026-12-04.

## Context
The developer reports that Artificer and Sentinel use most of the tokens
of a `/quest-forge` run. No per-agent measurement exists. Reading the
templates on 2026-12-04 found four likely causes:

1. Every full-suite run put the per-test output (the baseline used the
   JSON reporter) into context, three or four times per feature.
2. Artificer read eight Guild files whole (about 1,600 lines) in every
   mode, though implementation mode applies only part of each; Sentinel
   about 600 lines.
3. Each pass through the Warden fix cycle starts a fresh subagent that
   repeats all of that reading to fix a few findings.
4. One Artificer or Sentinel call covers a whole feature, and nothing
   bounds the size of a Feature Brief.

## Decision
Address the causes in order, one step at a time, without a summary
layer over the Guilds (it would duplicate rules and drift):

- **Suite output** — Testing/QA regression annex, "Running the suite":
  counts and failures only; coverage as totals, only where reported.
- **Section-scoped reading** — AI/Agents Guild, "Standard agent prompt
  structure": a required-reading list may name sections; the agent reads
  those plus the "Annexes" index. Artificer's implementation mode and
  Sentinel use it; scaffold and adopt modes still read whole files.
- **Fix mode** — the findings the developer asks to fix are written to
  `features[].fixFindings` in `.quest-progress.json`, so the cycle
  survives `/clear`. Their presence puts Artificer and Sentinel in fix
  mode: they read the findings, the files involved and the Guild
  sections cited, not their full lists. Warden's re-review is unchanged.
- **Feature size** — before writing a Feature Brief, Herald checks
  judgment signals (more than six acceptance criteria, more than one new
  `/lib` module or screen, a part usable on its own) and proposes slices;
  the developer approves, edits or keeps the feature whole. A split stays
  within one skill and its Checkpoints, rather than splitting Artificer
  into sub-steps that would add Checkpoints.
- **`model:` for Sentinel** (optional, not decided) — cost, not tokens.

## Consequences
- An agent can miss a rule that lives outside its named sections. The
  Warden still reads the Guilds whole, so such a miss surfaces at review.
- Renaming a Guild heading now also means updating the agent lists that
  cite it.
- The saving is estimated, not measured; compare the next storva
  `/quest-forge` with `/cost` against earlier runs.
