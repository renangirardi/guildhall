## Proposal: Cross-guild sync check should require a positive back-reference

**Affected Guild**: AI/Agents Guild — "Cross-guild synchronization" rule

**Context**: The rule's `automated (custom)` check verifies that a Guild
file referenced by another Guild's "Out of scope" line ("belongs to
Guild X once it exists") was touched in the same diff that closes the
gap. During the Documentation Guild's authoring, this passed a case it
shouldn't have: the Monitoring Guild's "Post-incident documentation
format" line was correctly removed from "Out of scope," but no
back-reference to the Documentation Guild's actual rule was added
anywhere else in `monitoring.md` — the file was touched, so the check
would have passed, even though the synchronization was incomplete. It
was caught by human review, not by the automated check, and fixed in a
follow-up revision.

**Proposed rule**: The check should require a positive match for the
closing Guild's name (or a link to the specific rule) somewhere in the
origin file's diff — not merely confirm that the file changed. A line
removed with nothing added in its place should fail the check, the same
way a line removed and replaced with an unrelated edit should.

**Evidence**: guildhall, Documentation Guild authoring session
(2026-08-24) — see `guilds/ai-agents.md`, "Cross-guild synchronization,"
which already documents this limitation inline as a known gap.

**Generalization test**: Applies the same way regardless of which two
Guilds are involved — any time one Guild's gap-closing diff only removes
the forward-reference without adding a real pointer back, the check's
blind spot is identical. This is exactly the kind of repeatable,
mechanical pattern the rule itself exists to catch in Guild content; it
should catch it in its own tooling too.

**Status**: Open — not yet promoted. Tightening the script requires
deciding what counts as a "real pointer" in a way that doesn't just trade
one loophole for another (e.g. a Guild name mentioned incidentally,
without an actual rule reference, would technically match a naive
name-search). Revisit before writing the stricter check.
