# Product/Ideation Guild — Vision Mode

> Annex of `guilds/product-ideation.md` (see its "Annexes" index). Read when:
> Herald runs in Vision Mode (`/quest-embark`), or anyone reads or
> edits a Quest Brief or the feature backlog.
> A section cited as "above" or "below" may live in `guilds/product-ideation.md` or
> another annex; its "Annexes" index says where.

## Vision Mode intake — a fixed round of questions before drafting
Superseding the old default of inferring everything the idea didn't
explicitly resolve and asking only when something was genuinely
ambiguous (that default survives, unchanged, for Feature Brief Mode —
see "Herald's authority" below): before writing `docs/quest-brief.md`,
Herald in Vision Mode always asks the developer a fixed round of
questions, covering the six points below, in a single message as a short
numbered list — not a multi-turn interview, and not left to Herald's
judgment about whether the idea already seems to answer one of them.
Confirming a point the idea already implied costs the developer one
line; a wrong silent inference this early is expensive, since every
downstream step — Loremaster's architecture, the whole feature backlog,
every Feature Brief a later `/quest-forge` writes — treats the Quest
Brief as settled. Evidence: developer feedback that Vision Mode's
prior ask-only-when-ambiguous default let the Quest Brief drift from
what was actually wanted, 2026-08-30.

1. **Problem and audience** — who actually uses this, and what pain it
   solves for them, in the developer's own words where the idea didn't
   already spell it out.
2. **Type, confirmed** — `web-app | api | mobile | cli | script`; for
   the first three, also single-user or multi-user, since that materially
   changes what Loremaster designs next. Folds in the existing
   `type`-as-default-to-confirm rule below rather than asking it twice.
3. **v1 boundaries** — what has to exist in the very first iteration
   versus what's deliberately left for later, feeding "Scope" and "Out
   of scope" directly instead of Herald guessing an iteration boundary
   on its own.
4. **Definition of done** — how the developer will know the Quest is
   actually working, stated concretely enough to become real acceptance
   criteria (see "Acceptance criteria must be verifiable" below).
5. **Known constraints** — any technical preference, required
   integration, or environment the Quest has to run in that the
   developer already knows about, rather than Herald or Loremaster
   discovering it later as a forced deviation. Explicitly includes
   whether this Quest depends on another application or service that
   doesn't exist yet (e.g. a frontend for a backend nobody has built) —
   flag it here by name, even loosely, so Loremaster can apply the
   Architecture Guild's "External dependencies — mocking and the
   integration contract" rule at `/quest-embark` instead of discovering
   the dependency implicitly from Scope.
6. **Explicit non-goals** — anything the developer actively does not
   want the Quest to do, as distinct from something merely left out of
   v1 — a deliberate choice the developer is stating up front, not an
   omission Herald is inferring on its own.

All six points are asked every time Vision Mode runs, even when the
idea already seems to cover one of them — the developer confirming or
correcting a restated point is the point of the round, not a formality
to skip past. If the developer's answers leave a point still
unresolved, that becomes an "Open questions / assumptions" entry in the
Brief rather than a reason to ask a second round — one round, then
draft (or stop entirely, per "When an idea (or a feature) is too vague
to become a brief yet" below, if the answers are still too thin to
write real content).
> Enforcement: agent-reviewed — whether Herald actually ran this round
> before drafting, versus drafting first and asking after, is checkable
> at Herald's own Checkpoint (AI/Agents Guild, "Per-agent Checkpoints")
> by whether the developer recalls being asked; no script yet verifies
> the six points were all covered.

## Quest Brief format — Vision Mode's output
A Quest Brief lives at `docs/quest-brief.md` and contains these sections,
in order. None are optional — a section with genuinely nothing to say
still exists, stating that explicitly (e.g. "Out of scope: none identified
beyond the acceptance criteria above"), rather than being dropped:
1. **Title** — the Quest's name, one line.
2. **Type** — exactly one of `web-app | api | mobile | cli | script` (master
   spec, section 3.1), using the same values as `guilds/manifest.json`'s
   `appliesTo` lists. This is what the guildhall CLI uses to select which
   conditional Guilds apply to the Quest — a value outside this vocabulary,
   or more than one value, isn't a Brief the CLI can act on.
3. **Problem / motivation** — one to three sentences, usually adapted
   directly from the developer's original idea: what problem this solves
   and for whom. Not a feature list — that's "Scope" below.
4. **Scope** — the app's overall vision and capabilities at the *Quest*
   level ("a CLI tool that renames files in a directory according to
   patterns"), not vague goals ("a file organization tool"), and not a
   feature-by-feature breakdown — that granularity belongs in
   `docs/feature-backlog.md` (loosely) and in each feature's own
   `docs/features/<slug>.md` (in full), per "Herald's two modes" above.
5. **Out of scope** — see the dedicated rule below.
6. **Acceptance criteria** — general, app-level success criteria only
   (e.g. "the tool is installable via a single command and runs offline")
   — see "Acceptance criteria must be verifiable" below for what
   "verifiable" means at this level versus at the Feature Brief level.
7. **Open questions / assumptions** — anything Herald had to assume
   rather than fully resolve, or is explicitly flagging forward for the
   Architect or for `/quest-embark`'s Checkpoint rather than deciding
   itself.
> Enforcement: automated (custom) — a script checks all seven headings are
> present in `docs/quest-brief.md` and that the Type value is one of the
> four values already declared in `guilds/manifest.json` (read from that
> file, not hardcoded separately, so the two can't drift). Whether the
> content under each heading is actually accurate, complete, and stays at
> vision-level rather than drifting into feature-by-feature detail is
> agent-reviewed and confirmed by `/quest-embark`'s human Checkpoint.

## Adopt mode — Vision Mode over existing code
`/quest-adopt` runs Vision Mode on a project that has code. All six intake
points still reach the developer in one message; those the code answers
are shown as inferred, with their source, for correction. Existing
behavior enters the backlog as `done`, marked `(pre-existing)`, with no
Feature Brief. Evidence: ADR 0009.
> Enforcement: agent-reviewed — at Herald's Checkpoint.

## Feature backlog format — Vision Mode's second output
`/quest-embark` does not end with just a Quest Brief; Herald also writes
`docs/feature-backlog.md` in the same invocation, per "Herald's two
modes" above. It is a loose, working list, not a second Quest Brief:
- One entry per candidate feature, each **one to two sentences** — enough
  to name what the feature is and why it matters, not enough to be
  actionable on its own. A backlog entry that reads like the start of a
  Feature Brief (acceptance criteria, edge cases) has overshot what this
  document is for.
- Each entry carries a **status**: `planned`, `in-progress`, or `done`.
  A `/quest-forge <feature>` invocation moves an entry from `planned` to
  `in-progress` when Herald starts that feature's Feature Brief, and to
  `done` once Warden's review of that feature completes — the same
  statuses `.quest-progress.json`'s `features` array tracks per entry
  (AI/Agents Guild), kept in sync rather than duplicated as a second
  source of truth.
- The backlog is never assumed complete. A developer describing a brand
  new feature at `/quest-forge` invocation time, one that was never in
  this file, is an expected and supported path (see "Herald's two modes"
  above) — not a sign the backlog was written wrong at `/quest-embark`.
  When that happens, Herald adds the new entry to the backlog as part of
  writing that feature's Brief, so the backlog stays the honest record of
  every feature the Quest has taken on, not just the ones anticipated up
  front.
- One entry per capability that works and ships on its own: an entry
  whose parts each answer a separate question is two entries, and an
  "and" in a slug is the sign. Why: quest-ledger's `-e-` entries failed
  the "Feature size" check at every `/quest-forge`, costing a split.
> Enforcement: agent-reviewed — no script yet checks the one-to-two-
> sentence discipline or that `status` values stay in sync with
> `.quest-progress.json`; both are candidates once a real Quest's backlog
> drifts in a way worth catching mechanically.

## `type` as a default to confirm, not a decision made from scratch
The rule above reads as if Herald infers `type` fresh from the idea every
time it runs. It doesn't actually start from nothing: the guildhall CLI's
`init` command already writes `questType` into `.guildhall-lock.json` at
scaffold time, from the developer's `--type` flag, before Herald is even
invoked for the first time — structurally, since `init` needs that value
up front to decide which conditional Guilds to copy in (master spec,
section 7). Surfaced concretely by calculator-quest, step 2 (Herald),
where the Product/Ideation Guild's own text still described `type` as
decided from scratch, with no mention of the value `init` had already
fixed earlier.
- Herald treats an already-fixed `type` as a **default to confirm**
  against the idea it's given, not a value to decide from scratch —
  surfaced as point 2 of Vision Mode's intake round above, not as a
  separate question. If the idea and the developer's answer are
  consistent with the fixed `type`, Herald proceeds.
- If the idea conflicts with the fixed `type` (e.g. `.guildhall-lock.json`
  says `cli`, but the idea describes something with user accounts and a
  browser UI), Herald does not block and does not silently overrule
  either value. It records the conflict — naming both the fixed `type`
  and what the idea implies — in the Quest Brief's "Open questions /
  assumptions" section, and leaves it for `/quest-embark`'s human
  Checkpoint to resolve, the same place this Guild already routes every
  other assumption Herald can't fully settle alone.
- **Why not block outright**: blocking `/quest-embark` entirely over a
  `type` mismatch would stop the flow earlier than every other ambiguity
  this Guild handles, all of which reach the Checkpoint through the Brief
  rather than a hard stop mid-invocation. A mismatched `type` is the same
  shape of problem — worth surfacing, not worth halting ideation for.
- **This rule is Vision-Mode-only, and unchanged by the three-phase
  restructuring**: `type` is fixed once, at `init`, before `/quest-embark`
  ever runs, and confirmed or flagged exactly once, inside that same
  `/quest-embark` invocation — never re-asked or re-confirmed by any
  `/quest-forge <feature>` invocation, since by the time a feature is
  being forged the Quest's `type` was already settled (and, if conflicted,
  already resolved at the Checkpoint) back at `/quest-embark`. Splitting
  the old flow into three skills changes *when* Vision Mode runs relative
  to feature work — it does not change this rule's substance.
> Enforcement: agent-reviewed — same backstop as "Herald's authority"
> above; `/quest-embark`'s Checkpoint is the resolution point for a
> recorded conflict.
