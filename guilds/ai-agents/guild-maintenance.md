# AI/Agents Guild — Guild maintenance

> Annex of `guilds/ai-agents.md` (see its "Annexes" index). Read when:
> editing a Guild, agent template, skill, or the master spec.
> A section cited as "above" or "below" may live in `guilds/ai-agents.md` or
> another annex; its "Annexes" index says where.

## Size limits for agent-read markdown
Every file below is loaded into an agent's context, often several at
once, before the agent does any work. Without a hard cap these files
only grow, so each type has a maximum line count, and every line in
them is at most 100 characters (so the line cap can't be met by writing
longer lines). Blank lines count.

| File | Max lines |
|---|---|
| `docs/spec.md` (guildhall) | 400 |
| Guild core file (`guilds/<id>.md`) | 250 |
| Guild annex (`guilds/<id>/<annex>.md`, linked from the core file) | 200 |
| Agent template (`templates/claude/agents/*.md`) | 120 |
| Skill (`templates/claude/skills/*/SKILL.md`) | 200 |
| Skill reference file (`templates/claude/skills/*/references/*.md`) | 200 |
| ADR (`docs/adr/NNNN-short-title.md`) | 80 |
| `CHANGELOG.md`, active part | 300 |
| `guild-proposals/README.md`, `process-gaps/README.md` (index) | 200 each |
| One entry in `guild-proposals/` or `process-gaps/` | 80 |
| `docs/architecture.md` (Quest) | 300 |
| `docs/integration-contract.md` | 200 |
| `docs/integration-contract/<operation>.md` | 200 |
| `docs/feature-backlog.md`, `docs/codemap.md`, `docs/conformance.md` | 150 each |

The limits apply both in guildhall and inside every Quest that installs
these files.

When a file would exceed its limit, shrink it by moving content out,
never by dropping a rule or cramming text:
- **History leaves.** How or why a rule was adopted goes to an ADR or
  `CHANGELOG.md`; the file keeps only the rule as it stands now.
- **Detail splits.** A Guild keeps its rules in the core file and moves
  long examples, schemas and rationale to annexes it links to, so an
  agent reads an annex only when its task needs it. A skill does the
  same with reference files next to its `SKILL.md`.
- **Resolved entries are archived.** Accepted, rejected or closed
  entries move out of the active file — to `<name>-archive.md` next to
  it (e.g. `CHANGELOG-archive.md`), or to the `archive/` folder of
  `guild-proposals/` and `process-gaps/` (`proposals-and-gaps.md`).
  Archives are not read by default and have no limit.
> Enforcement: automated (custom) — `guildhall check` fails when any
> file exceeds its line limit or the line-width limit, in guildhall and
> in an installed Quest, so it can gate a commit or CI run. Evidence:
> guildhall, 2026-12-01 — `docs/spec.md` had reached 1143 lines and
> this Guild 680; developer decision to make the limits blocking rather
> than advisory.

## Editing an active Guild is `agent-recommended, human-confirmed`
Rewriting or editing a Guild file that is `status: active` meets the same
two-condition test above, even though the "environment" here is the
guildhall repository rather than a Quest's production system: an active
Guild is consumed by every future Quest that runs `init` (impact well
beyond the task at hand), and a mistake in it isn't cleanly reversible —
a Quest that already ran `init` has no way to know the rule changed until
someone runs `update` (spec section 7). An agent must not rewrite an
active Guild unilaterally as a side effect of some other task; it
proposes the change and why, and a human confirms before it's committed.
This does **not** apply to the interactive Guild-authoring process this
repository already follows — prompt describing the change, draft
produced, human reviews and asks for revisions, human approves the
commit — since that process already satisfies the same intent through
its own back-and-forth. The rule exists for the case that process doesn't
cover: an agent editing an active Guild file on its own initiative,
outside that loop, in the middle of unrelated work.
> Enforcement: agent-recommended, human-confirmed — outside the
> established interactive authoring process; that process itself already
> satisfies the gate.

## Cross-guild synchronization
When a Guild rule closes a gap another Guild explicitly left open (an
"Out of scope" line, or a note like "belongs to Guild X once it
exists"), the origin Guild must be updated in the *same* commit/PR — not
just the Guild doing the closing. This is the pattern the Data Guild
already followed three times in one pass — closing gaps the Ops/Infra
Guild and the Monitoring Guild had each left open, and going back to
update both origin files rather than leaving them stale. Applying the
project's own generalization test to the pattern itself: does this apply
the same way regardless of which two Guilds are involved? Yes — any
time one Guild closes a gap named by another, the same staleness risk
exists, which is what makes it a rule here instead of a one-off habit.
> Enforcement: automated (custom) — a CI check on the guildhall repo
> itself scans every Guild file for forward-reference patterns in its
> "Out of scope" section ("belongs to Guild X", "owned by Guild X") and
> fails if the referenced file wasn't touched in the same diff. Same
> reasoning the Data Guild applied to its point-in-time-recovery check:
> the pattern is mechanical enough to script, so it's implemented
> directly rather than left as a future candidate.
>
> Known limitation: the check only proves the origin file was *touched*
> in the same diff, not that the removed line was actually replaced by a
> real pointer back to the closing Guild's rule — a line could be deleted
> outright, or edited for an unrelated reason, and still pass. The
> Monitoring Guild's "Post-incident documentation format" closure (by the
> Documentation Guild) hit exactly this blind spot: the "Out of scope"
> line was correctly removed, but the back-reference in "Incident
> response" was initially missed, and the automated check had no way to
> catch that. Logged as a `guild-proposals/` candidate for guildhall
> itself: tightening the script to also require a positive reference to
> the closing Guild's name somewhere in the origin file's diff, not just
> touching the file.
