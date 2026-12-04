# Product/Ideation Guild

> Applies to: all Quests
> Status: active

## Purpose
Defines the minimum shape of the two documents Herald, the Product agent,
produces across its two modes (see "Herald's two modes" below) — the
Quest Brief that `/quest-embark` turns a developer's loose, 2-3-sentence
idea into, and the Feature Brief that each `/quest-forge <feature>` call
turns one backlog entry (or a feature described fresh, never in the
backlog) into. The Quest Brief survives largely unchanged from
`/quest-embark`'s architecture design through the Checkpoint that
approves it, at the end of that same skill; a Feature Brief exists only
for the lifetime of the `/quest-forge` invocation it belongs to, feeding
straight into that invocation's implementation, tests, and review. The
AI/Agents Guild already defines Herald's decision authority — *"decides
how to structure and phrase whichever brief it is currently writing. Does
not decide whether the Quest gets built at all ... nor which feature gets
forged next"* — this Guild defines *what* each brief structures: the
required sections for each, how acceptance criteria must be written to
stay checkable, and where the line falls between what Herald can
formalize on its own and what it must ask the developer before
proceeding. It does not redefine that authority boundary.

The Documentation Guild's README rule already assumes the Quest Brief
exists at `docs/quest-brief.md` and treats it as the Quest's single
source of truth for the app's *vision*, never duplicated into the README
itself — this Guild is what makes that assumption concrete. Section 3.1
of the master spec defines the Brief's `type` field (`web-app | api | cli
| script`), used by the guildhall CLI to decide which conditional Guilds
get copied into a new Quest — this Guild formalizes that field as a
required part of the Quest Brief's format below, using the exact same
vocabulary already in `guilds/manifest.json`'s `appliesTo` lists, not a
second one that could drift out of sync with it. That the Architecture
Guild has not yet defined a default stack or folder layout for
`cli`/`script` Quests (its own "Out of scope," "Real gap") does not block
this Guild: a Quest Brief only needs to name its `type` honestly, not
resolve what that type's stack should be — that gap belongs to the
Architecture Guild to close, not this one.

Consulted by Herald when drafting either brief, and by the developer at
`/quest-embark`'s Checkpoint as the standard the Quest Brief is read
against before it's approved. A Feature Brief gets its own Checkpoint,
right after Herald inside `/quest-forge` (AI/Agents Guild, "Per-agent
Checkpoints"), before Artificer implements anything.

## Rules

### Annexes
This core file holds the rules Herald needs in both modes. Mode-specific
rules live in `guilds/product-ideation/`; read an annex when its trigger applies.
A reference to a section of this Guild by name resolves to the file
below.

- **`vision-mode.md`** — Vision Mode (`/quest-embark`). Sections:
  "Vision Mode intake — a fixed round of questions before drafting",
  "Adopt mode — Vision Mode over existing code" (`/quest-adopt`),
  "Quest Brief format — Vision Mode's output", "Feature backlog format
  — Vision Mode's second output", "`type` as a default to confirm,
  not a decision made from scratch".
- **`feature-brief-mode.md`** — Feature Brief Mode (`/quest-forge`).
  Sections: "Feature Brief format — Feature Brief Mode's output",
  "Feature size: one Artificer pass", "Data and surfaces shared between
  features",
  "Herald's authority: what it infers versus what it asks", "Amending
  an approved Quest Brief from a `/quest-forge` Checkpoint".
- **`scope-and-maturity.md`** — proposing a change to this Guild.
  Sections: "Out of scope", "Enforcement maturity".
- **`changelog.md`** — this Guild's version history.

### Herald's two modes: Vision Mode and Feature Brief Mode
Herald does not always produce the same document, or the same amount of
it. Which one it writes, and how complete that document is, depends
entirely on which skill invoked it — the AI/Agents Guild's "Orchestration
model — three Quest-phase skills" is the authority on the skills
themselves; this rule is what each mode means for the *content* Herald is
responsible for.

- **Vision Mode** — invoked once per Quest, by `/quest-embark`. Herald
  produces the Quest Brief (`docs/quest-brief.md`, format below) *and*
  the feature backlog (`docs/feature-backlog.md`, format below) in the
  same invocation. The Quest Brief is **deliberately incomplete**: it
  covers the app's overall vision, its `type`, and general, app-level
  success criteria — it does not, and must not, break acceptance
  criteria down feature by feature. The backlog is the intentional home
  for that feature-level detail, and even there only in loose, one-to-
  two-sentence form per candidate feature — full acceptance criteria,
  scope, and edge cases for any one feature are Feature Brief Mode's job,
  not Vision Mode's.
- **Feature Brief Mode** — invoked once per `/quest-forge <feature>`
  call, as many times as the backlog (and the developer) need. Herald
  takes one feature — either an existing `docs/feature-backlog.md` entry,
  or a feature the developer describes fresh at invocation time that was
  never in the backlog — and produces a complete, detailed Feature Brief
  for *only* that feature at `docs/features/<slug>.md` (format below):
  full acceptance criteria, scope, and edge cases. Nothing about any
  other feature is in scope for this invocation, including other
  `planned` backlog entries.

**Why the split, not one document written twice**: the Quest Brief's
incompleteness is not a temporary state meant to be filled in later by
editing the same file — it's the intended end state of that document.
Feature-level detail lives permanently in `docs/features/<slug>.md`
files, one per forged feature, never folded back into
`docs/quest-brief.md`. A Quest Brief that eventually enumerated every
feature in full would just duplicate what the backlog and each Feature
Brief already say, with two places that could drift out of sync.
> Enforcement: agent-reviewed — whether a given Quest Brief has actually
> stayed at vision-level, versus drifted into feature-by-feature detail
> that belongs in a Feature Brief instead, is a judgment call for
> whichever human reviews it at `/quest-embark`'s Checkpoint.

### Acceptance criteria must be verifiable
An acceptance criterion is only useful if a reader with no further context
can check it against the finished Quest (or, for a Feature Brief, the
finished feature) and get an unambiguous yes or no — not one that requires
going back to the developer to ask what was actually meant. This applies
to both documents Herald writes, at the level of detail each is meant to
carry (per "Herald's two modes" above): the Quest Brief's general,
app-level criteria, and a Feature Brief's full, feature-level criteria.
- **Test**: could a human reviewing the relevant document — the Quest
  Brief at `/quest-embark`'s Checkpoint, or a feature against its Feature
  Brief once forged — evaluate this criterion without needing to ask a
  clarifying question first? If not, it isn't specific enough yet. This is
  a human judgment for the Quest Brief's app-level criteria, applied at
  `/quest-embark`'s Checkpoint; for a Feature Brief, Warden's review
  inside `/quest-forge` is the first check, with any features included in
  a given release getting a further human look at that `/quest-ship`
  run's Checkpoint. Warden's own checklist (AI/Agents Guild) stays
  "Security + Code Style, including the language check" — checking
  implementation against a brief's acceptance criteria is a judgment
  Herald and the human Checkpoints apply, not something this rule folds
  into Warden's scope.
- Vague, not acceptable on its own: "the app should be fast," "good UX,"
  "handles errors well."
- Concrete, acceptable: "the CLI exits with a non-zero code and a message
  on stderr when given a missing file," "an invalid form submission shows
  an inline error next to the offending field, per the Security Guild's
  input-validation rule," "the search endpoint returns results within
  500ms for a typical query."
- A criterion may reference a rule another Guild already owns (the input-
  validation example above) instead of restating it — the brief points at
  the standard, it doesn't duplicate it.
- **Why this matters downstream**: a vague criterion doesn't remove the
  ambiguity, it just defers it — from whichever invocation is writing it,
  where the developer is available to resolve it cheaply, to a later
  `/quest-ship` Checkpoint, where resolving it means reopening a decision
  that should already have been settled.
> Enforcement: agent-reviewed — Herald applies the checkability test while
> drafting either document; the relevant human Checkpoint is the backstop
> if a vague criterion slips through.

### Explicit "out of scope" in either brief
Already used informally since the MVP (master spec, section 9); this Guild
makes it a required section in both the Quest Brief and every Feature
Brief, rather than an implicit habit that depends on whoever's writing it
remembering to include it.
- A Quest Brief states what the Quest will *not* do in this iteration; a
  Feature Brief states what that one feature will not do — not because
  it's a bad idea, but to give Artificer a boundary instead of an
  unstated one it has to guess at during `/quest-embark`'s scaffold or a
  `/quest-forge` invocation's implementation.
- Same discipline a Guild document itself follows in its own "Out of
  scope" section (spec, section 3.2), applied one level down: distinguish
  what's left out because of a real constraint the developer stated ("no
  mobile app — web only, no device to test against") from what's left out
  as a deliberate minimum-scope call for this iteration ("no user
  accounts — single-user tool for v1").
- **Why this matters for the Checkpoint**: an item silently missing from a
  brief is indistinguishable from an oversight Herald simply didn't think
  of. The same item, explicitly listed as out of scope, is a decision the
  developer already saw and can push back on — at `/quest-embark`'s
  Checkpoint for the Quest Brief, or at the next `/quest-ship` run for a
  feature that's part of that release — instead of surfacing as a
  surprise once the Quest (or feature) is already built.
> Enforcement: automated (custom) — a script checks the section exists and
> is non-empty in both `docs/quest-brief.md` and every
> `docs/features/<slug>.md` (a placeholder like "TBD" doesn't count, and
> fails the same check). Whether a given item is reasonably scoped, versus
> scoping out something the Quest or feature can't actually work without,
> is agent-reviewed.

### When an idea (or a feature) is too vague to become a brief yet
If, after the intake round (Vision Mode) or the clarifying question
(Feature Brief Mode) above, the developer's answers are still too thin
to fill in Problem/Scope/Acceptance criteria (Vision Mode) or Scope/
Acceptance criteria/Edge cases (Feature Brief Mode) with anything
concrete — not merely missing the `type` value, but genuinely short on
what the Quest or feature is for — Herald does not produce a brief anyway,
padded with placeholder or generic content just to satisfy the format
rules above.
- A brief that merely *looks* complete is worse than an explicit stop: it
  passes a heading-presence check, then fails silently later — either at
  the relevant Checkpoint, where the developer now has to substantially
  rewrite it instead of just approving it, or worse, after Loremaster has
  already designed architecture against a Quest Brief that didn't
  actually mean anything, or Artificer has already implemented against a
  Feature Brief that didn't.
- Correct behavior: state plainly what's still missing, ask again, and do
  not proceed — to architecture design in Vision Mode, or to
  implementation in Feature Brief Mode — until there's enough to write
  real, checkable content in each section.
- This is this Guild's own instance of the same principle behind the
  AI/Agents Guild's "Encountering a Guild in draft status" fallback:
  proceed with a documented judgment call when the gap is low-stakes,
  stop rather than paper over it when proceeding would let something
  unsound reach a gate it isn't ready for. `/quest-embark`'s Checkpoint is
  exactly that gate for a Quest Brief; Warden's review inside
  `/quest-forge`, and the next `/quest-ship` Checkpoint that feature is
  part of, are the equivalent for a Feature Brief — a malformed or hollow
  brief should never be the thing sitting in front of a reviewer.
> Enforcement: agent-reviewed — whether an idea or feature has crossed
> from "needs one clarifying question" into "not yet resolvable without a
> brief that just restates the ambiguity" is a judgment call; the
> relevant human Checkpoint is the ultimate backstop if Herald proceeds
> anyway.

## Proposal log
See the master spec, section 6.

## Changelog
See `guilds/product-ideation/changelog.md`.
