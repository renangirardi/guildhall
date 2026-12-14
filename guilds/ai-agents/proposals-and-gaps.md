# AI/Agents Guild — Proposals and process gaps

> Annex of `guilds/ai-agents.md` (see its "Annexes" index). Read when:
> an agent has found something that may become a Guild rule or a process gap.
> A section cited as "above" or "below" may live in `guilds/ai-agents.md` or
> another annex; its "Annexes" index says where.

## How the two logs are stored
`guild-proposals/` and `process-gaps/`, at the Quest's root (and at
guildhall's own), share one layout (ADR 0012):
- **One file per entry**, named `YYYY-MM-DD-short-title.md` — the date
  it was logged plus a kebab-case slug of its title; on a clash, add
  `-2`. It holds one entry in its log's format (spec section 6 for a
  proposal; the folder's `README.md` for a gap), ending in a
  `**Status**` line.
- **`README.md` is the index**: the log's rules and entry format, then
  one line per open entry: `- [Title](file.md) — <Guild> — <Quest, date>`
  (a gap names the area it affects instead of a Guild). To see what is
  open, read the index, not every entry.
- **Writing an entry** — create the file and add its index line in the
  same step. Before writing, scan the index: if an open entry already
  covers the finding, add the new evidence to that file instead.
- **Resolving an entry** — accepted, rejected or closed entries move to
  `archive/` in the same folder, and their index line is removed.
  `archive/` is not read by default.
> Enforcement: automated (custom) for size — `guildhall check` limits
> `README.md` and each entry ("Size limits", `guild-maintenance.md`);
> agent-reviewed for the index matching the files.

## Logging a `guild-proposals/` entry
Use the master spec's own generalization test (section 3), reworded for
a decision made mid-Quest: *if 5 completely different Quests hit this
same situation, would the same rule apply to all of them?*
- **Yes** → it's a candidate Guild rule. Log it in `guild-proposals/`
  using the format in spec section 6, even without certainty it'll be
  accepted — capture is automatic and cheap; promotion is human and
  deliberate (spec section 6's stated principle).
- **No** (the rule only makes sense because of something specific to
  this Quest — its data, its scale, its audience) → it's a Quest-specific
  decision. Document it inline instead (a code comment only if the WHY
  is non-obvious, per the Code Style Guild) — not in
  `guild-proposals/`.
- A proposal doesn't have to be a brand-new idea. Filling a gap a Guild
  already flagged as open — an "Out of scope" line, or a note like the
  `tsc` type-check gap the Ops/Infra Guild left for the Architecture or
  Code Style Guild — is exactly the kind of thing to log, since the gap
  was already recognized as wanted.
> Enforcement: agent-reviewed — applying the generalization test is a
> judgment call by definition.

## Logging a `process-gaps/` entry
"Logging a `guild-proposals/` entry" above only covers the case where
an agent affirmatively concludes something generalizes into a candidate
Guild rule. It says nothing about the case one step short of that: an
agent identifies something real, but concludes that acting on it, or
logging it as a Guild proposal, is not its scope right now. That
conclusion is itself a real decision — a Guild rule staying unwritten,
or a real problem staying unfixed, is a choice being made, not an
absence of one — and it must not live only as an implicit note in
`.quest-progress.json` (or equivalent progress-tracking state). That
file tracks *where the flow is*; nothing reads it looking for a
scope-boundary decision like this one, so a finding recorded only there
is effectively lost the moment the Quest moves past that step.
- **When this applies**: any time an agent reaches "this is real, but
  it's not my scope to act on or log as a Guild proposal right now" —
  whether because the fix belongs to a step or agent that hasn't run
  yet, because it falls outside every Guild's current authority
  boundary, or because acting on it would itself need the
  `agent-recommended, human-confirmed` gate this Guild already defines
  and there's no way to see that through in the current turn.
- **What to log**: an entry in `process-gaps/` — distributed to every
  new Quest by `guildhall init` the same way `guild-proposals/` is
  (see the master spec, section 7, and `bin/cli.js`) — in the format
  its folder's `README.md` documents: what was observed, why it wasn't
  escalated as a Guild proposal, a suggested next step if the agent has
  one, and a status.
- **Why a separate log, not a `guild-proposals/` entry marked
  "rejected"**: the two questions are genuinely different. A
  `guild-proposals/` entry asks "should this become a Guild rule?" —
  a yes/no/defer decision, per "Logging a `guild-proposals/` entry"
  above. A `process-gaps/` entry asks "should someone act on this at
  all, and if so, how?" — the answer might turn out to be a Guild rule,
  but just as easily a one-off fix, a maintenance Quest, or a formal
  incident. Folding the second question into the first would force
  every real-but-out-of-scope finding through a generalization test it
  was never trying to pass.
- **Escaped regressions are always logged**: a regression found after
  its feature was marked `done` (Testing/QA Guild, "Regression
  prevention", rule 7) gets an entry regardless of the agent's scope
  conclusion, naming the rule that should have caught it.
- **Not yet decided**: whether an entry needs a severity tag (e.g.
  distinguishing an incident-shaped finding from a low-stakes note) is
  explicitly left open, to be revisited once the mechanism has seen real
  use — not guessed at now with no real entries to validate against, the
  same discipline this Guild's own "Out of scope" sections already
  apply elsewhere.
> Enforcement: agent-reviewed — recognizing "this is real but not my
> scope right now," like the generalization test above, is a judgment
> call. `guildhall review-proposals` surfaces logged entries from every
> known Quest's `process-gaps/` for human review, in a section kept
> separate from `guild-proposals/` — accept/reject doesn't apply the
> same way to a process gap as it does to a candidate rule.
