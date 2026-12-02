# Documentation Guild — Scope and enforcement maturity

> Annex of `guilds/documentation.md` (see its "Annexes" index). Read when:
> proposing a change to this Guild.
> A section cited as "above" or "below" may live in `guilds/documentation.md` or
> another annex; its "Annexes" index says where.

## Out of scope

**Real gap, not a conscious decision:**
- **Diagramming conventions** (architecture diagrams, sequence diagrams)
  — no standard tool or format has been chosen. Nothing here says why;
  it just hasn't been picked yet.

Worth a `guild-proposals.md` entry once a real Quest's architecture is
complex enough that a diagram would actually help a reader, rather than
guessed at now with nothing to validate against.

**Conscious minimum-scope decisions:**
- **Documentation site generators** (Docusaurus, VitePress, or
  equivalent) — a Quest's docs live as plain markdown in its own repo;
  no rendered site is standard yet.
- **Auto-generated API reference docs** (OpenAPI/Swagger UI, TypeDoc) —
  not needed at the current scale of a personal-project API surface.
- **A CHANGELOG.md convention** per Quest — commit history (Conventional
  Commits, per the Code Style Guild) is the record for now.
- **Translation / i18n of documentation** — the language policy (master
  spec, section 8) is English-only; there is no multi-language docs need
  to address.

These four are candidates for a future revision of this Guild once real
Quests surface a concrete need, not something to re-propose from scratch
via `guild-proposals.md`.

## Enforcement maturity
The README section-presence check already matured directly into
`automated (custom)` above, the same way the "component has a test file"
check did in the Testing/QA Guild — checking that a heading exists is
mechanical, even though the content under it stays agent-reviewed. Of the
rules still fully `agent-reviewed`, "Post-incident documentation" is the
next-best partial candidate: whether an incident cleared the Monitoring
Guild's detection/diagnosis path at all is a mechanical presence check
(did an alert fire, did a healthcheck fail) that could be scripted to
remind the Ops agent a write-up is due, before the deeper judgment of
whether that write-up is *complete enough* ever automates. The ADR-worthy
test, by contrast, is a poor maturity candidate: deciding whether a
technical alternative was a "real tradeoff" depends on reading intent
behind a specific decision, the same way the Data Guild's expand/contract
compatibility judgment does.
