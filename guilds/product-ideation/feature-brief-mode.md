# Product/Ideation Guild — Feature Brief Mode

> Annex of `guilds/product-ideation.md` (see its "Annexes" index). Read when:
> Herald runs in Feature Brief Mode (`/quest-forge <feature>`), or
> anyone reads or edits a Feature Brief.
> A section cited as "above" or "below" may live in `guilds/product-ideation.md` or
> another annex; its "Annexes" index says where.

## Feature Brief format — Feature Brief Mode's output
A Feature Brief lives at `docs/features/<slug>.md` — one file per forged
feature, written the first time that feature's `/quest-forge` invocation
runs, never before. `<slug>` is a short, URL-safe, kebab-case identifier
Herald derives from the feature's name (matching the `slug` field
`.quest-progress.json`'s `features` array records — AI/Agents Guild), and
must match the corresponding `docs/feature-backlog.md` entry when one
exists. Contains these sections, in order, with the same "nothing is
optional" discipline as the Quest Brief above:
1. **Title** — the feature's name, one line.
2. **Context** — one to two sentences on how this feature relates to the
   Quest's overall vision in `docs/quest-brief.md` — not a restatement of
   the whole Brief, just the connection.
3. **Scope** — what this feature will do, as concrete capabilities, at
   the same level of concreteness the Quest Brief's "Scope" rule above
   requires at the Quest level.
4. **Out of scope** — see the dedicated rule below, scoped to this one
   feature.
5. **Acceptance criteria** — full, checkable, feature-level detail — see
   "Acceptance criteria must be verifiable" below, which applies at full
   strength here, unlike the general, app-level criteria Vision Mode
   writes into the Quest Brief. Every concrete example in a criterion is
   data the Quest's stored schema accepts (formats, ranges, required
   fields); an input the schema refuses belongs in "Edge cases", saying
   it is refused. Why: a criterion whose own example can't be stored can
   never pass (storva, `workout-history`). A criterion that widens what
   an earlier feature restricted lists each existing test assertion it
   changes, by file and line (or by subject, Testing/QA Guild's
   regression annex), and says what stays asserted, so Sentinel
   doesn't guess how far to loosen them (quest-ledger).
   A Brief that adds a URL or query parameter states what an absent,
   empty, unknown or repeated value does: the page never crashes, never
   silently changes totals, and says what it ignored (quest-ledger).
   A Brief that shows or stores a computed figure (count, average,
   percentage, total, trend) states for each: the formula; the window
   (start, end, which timestamp, inclusive ends, local time or fixed
   milliseconds); what is excluded and whether that is shown; rounding,
   units and zero; and one worked example — a small dataset with a record
   on each boundary and one excluded record, and the exact output, which
   a criterion tests. Why: left unstated, the implementer picks silently
   and a later test only freezes the pick (storva, `progress-dashboard`).
6. **Edge cases** — inputs, states, or conditions specific to this
   feature that Sentinel's tests (Testing/QA Guild) and Warden's review
   need to know about explicitly, rather than discovering them
   unprompted during implementation.
7. **Open questions / assumptions** — same purpose as the Quest Brief's
   own section, scoped to this feature.
> Enforcement: agent-reviewed — no script yet checks these seven headings
> the way "Quest Brief format" above is checked; a candidate once a real
> Quest has forged enough features to be worth automating against.

## Feature size: one Artificer pass
A Feature Brief describes what one Artificer pass builds and one
Sentinel pass tests. Before writing, Herald checks the feature against
these signals; if any applies, it stops and proposes a split instead:
- more than six acceptance criteria would be needed;
- more than one new `/lib` module, or more than one new screen, route or
  command;
- a part the developer could use, or ship, on its own.

The proposal lists the slices, each with a slug and one sentence, and
which one this `/quest-forge` builds — the first that works on its own.
On approval, Herald writes the Brief for that slice only, replaces the
original backlog entry with the slices (the others `planned`), and names
the others by slug in "Out of scope". The developer may keep the feature whole; Herald
then records that choice under "Open questions / assumptions".
Why: one Artificer or Sentinel call holds the whole feature in context,
and every fix-cycle pass repeats it; a smaller feature costs less at
each step and fails review less often (ADR 0010).
> Enforcement: agent-reviewed — Herald asks before writing; the signals
> are judgment, not a count a script could check.

The same check runs when work is deferred into an existing `planned`
backlog entry — from any Checkpoint or an upgrade: the agent that defers
it re-checks that entry against the signals above and proposes the split
in the same report, instead of leaving it to be found at the entry's own
`/quest-forge`. Why: storva's `malformed-record-handling` grew past one
Artificer pass through three separate deferrals no one re-checked.
> Enforcement: agent-reviewed.

## Data and surfaces shared between features
- When a feature touches a UI surface or data that another backlog entry
  also touches, "Out of scope" names that entry by slug and says which
  part each owns. Scope states any data contract the later feature will
  rely on (e.g. a stored key and its shape).
- The Brief that owns a record type states its value ranges as part of
  the domain schema, not only of the form, and names the backlog features
  that also write that record as bound by them.
- The Brief that owns a deletable record states its deletion policy:
  block, cascade (with confirmation) or soft-delete, and which
  referencing records block it. Default: block while live records
  reference it; historical records keep a snapshot of what they show and
  never block.
- A Brief that ships default records the app writes itself states:
  when they are written (fresh store, upgrade, or both), once only;
  whether a deleted or edited default is ever re-created (default:
  never); whether defaults are marked or ordinary records (default:
  ordinary); what an import does with them (default: replaces them,
  never seeds); and that each passes the record's own schema.
Evidence: storva, `/quest-forge` `pwa-offline-shell` and
`exercise-management`, 2026-11; `muscle-group-management`, 2026-12.
> Enforcement: agent-reviewed — at Herald's Checkpoint.

## Herald's authority: what it infers versus what it asks
The AI/Agents Guild already grants Herald authority over *how* to
structure and phrase whichever brief it's writing. This rule draws the
line for *content* it can decide alone versus content it must ask the
developer about first. Vision Mode's version of this line is the fixed
intake round above — all six of its points are asked, never inferred —
so the ambiguity-triggered model below applies at full strength only to
**Feature Brief Mode**, where a single feature is a much smaller
decision than the whole Quest's shape and a six-point intake round
would be overkill for a one-line feature request.
- **Formalizes alone** (both modes): phrasing and section structure, and
  translating an intake answer (Vision Mode) or a feature description
  (Feature Brief Mode) into the format above.
- **Feature Brief Mode asks the developer first**, before producing a
  Feature Brief at all, when either holds:
  - The feature is ambiguous enough that two genuinely different Feature
    Briefs could be written for it.
  - It's open-ended enough that a meaningful "Out of scope" section for
    just that feature can't be written without Herald unilaterally
    picking an iteration boundary the developer never stated.
  `type` itself is never asked here — it's already settled by Vision
  Mode's intake round (see "`type` as a default to confirm" below, which
  applies unchanged regardless of mode).
- **Feature Brief Mode drafts with proposed defaults** for every other
  open product call — e.g. an architecture item tagged
  `[REVISIT: <feature>]` — whose alternatives are few and bounded: it
  picks one, writes the Brief on it, and lists each such call under
  "Open questions / assumptions" with the alternatives it set aside.
  The Feature Brief's own Checkpoint is where the developer confirms or
  overrides them, so asking first would only add a second pause.
  Evidence: storva, `/quest-forge pwa-offline-shell`, 2026-12.
- **Why one question, not an intake form — Feature Brief Mode only**: for
  a single feature, the goal stays one clarifying question (or a short
  numbered list, if more than one thing is genuinely unclear) — not
  exhaustive requirements gathering for a one-line feature request. This
  mirrors the Security Guild's one-sentence dependency justification:
  enough friction that an ambiguous feature doesn't silently become a
  guessed Brief, not so much that feature-forging stops being fast.
  Vision Mode's fixed round above is a deliberate, one-time exception to
  this "not an intake form" principle, justified by how much more the
  Quest Brief shapes everything built afterward than any single Feature
  Brief does.
> Enforcement: agent-reviewed — the AI/Agents Guild's "Agent roles and
> decision authority" is the backstop when Herald oversteps into deciding
> something ambiguous instead of asking, in Feature Brief Mode. For
> Vision Mode, the backstop is simpler: whether the intake round
> actually happened before the Brief was drafted, checkable at Herald's
> own Checkpoint (AI/Agents Guild, "Per-agent Checkpoints") by whether
> the developer recalls being asked.

## Amending an approved Quest Brief from a `/quest-forge` Checkpoint
When the developer, at a Checkpoint inside `/quest-forge`, decides a
change to something the approved Quest Brief states (its Scope, an
app-level acceptance criterion), the Quest Brief is edited in place in
the same change as the Feature Brief:
- The amended text carries an inline note naming the Checkpoint that
  decided it (`/quest-forge <slug>`, <agent>, <date>) and quoting the
  wording it replaced.
- If the point was listed under the Quest Brief's "Open questions /
  assumptions", that entry says it was resolved there.
- The matching `docs/feature-backlog.md` entry is updated in the same
  change, if its description no longer holds.
- No ADR, unless the change is also architectural (Documentation Guild,
  "ADR format"). `/quest-embark` is not re-run: the Checkpoint that
  decided the change is already the human approval.

Only a change the developer decided counts; Herald never amends the
Quest Brief on its own initiative — it proposes the change under the
Feature Brief's "Open questions / assumptions" instead.
Evidence: storva, `/quest-forge workout-session`, 2026-12.
> Enforcement: agent-reviewed — the Checkpoint that presents the
> amended Quest Brief is the backstop: a Quest Brief edit with no
> Checkpoint note is sent back before approval.
