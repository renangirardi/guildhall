# Product/Ideation Guild — Scope and enforcement maturity

> Annex of `guilds/product-ideation.md` (see its "Annexes" index). Read when:
> proposing a change to this Guild. Not needed to write a brief.
> A section cited as "above" or "below" may live in `guilds/product-ideation.md` or
> another annex; its "Annexes" index says where.

## Out of scope

**Real gap, not a conscious decision:**
- **Amending a Quest Brief after its Checkpoint approval** — the
  Documentation Guild's ADR rule assumes a Brief is settled "at or before
  the Checkpoint" that closes `/quest-embark`, but no Guild, including
  this one, defines what happens when a later `/quest-forge` or
  `/quest-ship` invocation surfaces a needed change to the Quest Brief
  itself — a missed piece of the app's vision, an app-level acceptance
  criterion that turns out to be wrong. This is narrower than it was
  under the old flow, since feature-level detail no longer lives in the
  Quest Brief at all (it lives in `docs/features/<slug>.md`, which each
  `/quest-forge` invocation is free to write fresh), but the gap for the
  Quest Brief's own vision-level content is real and still open. Whether
  amending it requires re-running `/quest-embark`'s Checkpoint, is
  captured as an ADR instead (Documentation Guild), or is simply edited
  in place isn't decided anywhere yet. No real Quest built with the full
  flow has hit this case yet (master spec, section 1); worth a
  `guild-proposals.md` entry once one does, not guessed at here with
  nothing to validate it against.

**Conscious minimum-scope decisions**, by contrast — deliberately not yet
covered:
- **UI/wireframe or visual requirements in the Brief** — this Guild's
  format stops at functional scope and checkable acceptance criteria, not
  visual design. The UX/Frontend Guild's "Visual requirements in the
  Quest Brief" rule now closes this: an acceptance criterion may
  reference that Guild's token-conformance and WCAG baseline rules
  directly instead of restating them, the same cross-guild-reference
  pattern this Guild's own acceptance-criteria rule already demonstrates
  with the Security Guild's input-validation example; anything beyond
  that objective baseline (a specific visual identity, a layout, "how it
  should feel") stays Quest-specific and belongs in this Guild's Scope
  section, not standardized by either Guild. No wireframing/mockup tool
  is chosen by either Guild — see the UX/Frontend Guild's "Out of scope."
- **Effort estimation or timelines** (story points, target dates) — this
  is a personal project with a single developer deciding priority
  directly, not a team-planning process with stakeholders to coordinate
  against; a formal estimation field would be process for its own sake.
- **Prioritization or sequencing, across Quests or within one Quest's
  feature backlog** — this Guild governs the *content* of the Quest
  Brief, the feature backlog, and each Feature Brief, not the order
  anything gets built in. Deciding which idea to build next is a
  developer decision made before `/quest-embark` even starts; deciding
  which `docs/feature-backlog.md` entry to forge next, and in what order,
  is equally a developer decision made by choosing what to pass to
  `/quest-forge` — neither is something this Guild's formats need to
  encode (no priority field, no ranking).

These are candidates for a future revision of this Guild once a real Quest
surfaces a concrete need, not something to re-propose from scratch via
`guild-proposals.md` — the same generalization discipline the Architecture,
Security, and Code Style Guilds' own "Out of scope" sections already apply
to their deferred items.

## Enforcement maturity
The heading-presence and `type`-value checks in "Quest Brief format," and
the non-empty check in "Explicit 'out of scope' in either brief," were
implemented directly as `automated (custom)` above rather than left as
future candidates — both are mechanical presence checks, the same shape as
the README section-presence check that matured the same way in the
Documentation Guild. Of the rules that stay `agent-reviewed`, "Acceptance
criteria must be verifiable" is the strongest partial candidate: a script
can flag a criterion containing a small lexicon of vague terms ("fast,"
"good," "nice," "robust," "user-friendly," "handles X well") for mandatory
rewrite before it's ever accepted — the same heuristic shape as the Code
Style Guild's Portuguese-stopword scan and the Security Guild's
`NEXT_PUBLIC_` name heuristic. It would catch the clearest cases without
ever fully replacing a human or agent judging whether a criterion that
*passes* the lexicon check is actually specific enough. "Herald's
authority" (Feature Brief Mode's ambiguity trigger) and "When an idea (or
a feature) is too vague" are poor maturity candidates by contrast — both
depend on judging whether an idea or feature is ambiguous, the same kind
of intent-reading the Architecture Guild's "stated deviation is actually
justified" judgment depends on, and neither reduces to a mechanical
check. "Vision Mode intake" is different in kind: whether all six points
were *asked* is a mechanical presence check on the conversation, the same
shape as the heading-presence checks above — a script could flag a Quest
Brief written without a matching six-point intake round in the same
session's transcript. It stays `agent-reviewed` for now only because no
tooling yet inspects conversation transcripts the way it already inspects
`docs/quest-brief.md` itself; whether the *answers* were used well is a
separate, judgment-dependent question that stays agent-reviewed either
way.
