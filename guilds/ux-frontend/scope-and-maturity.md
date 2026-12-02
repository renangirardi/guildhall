# UX/Frontend Guild — Scope and enforcement maturity

> Annex of `guilds/ux-frontend.md` (see its "Annexes" index). Read when:
> proposing a change to this Guild.
> A section cited as "above" or "below" may live in `guilds/ux-frontend.md` or
> another annex; its "Annexes" index says where.

## Out of scope

**Real gap, not a conscious decision:**
- **A concrete screen-reader testing protocol** — "Accessibility baseline"
  above names the spot check but not which tool/browser combination is
  standard or what a pass/fail bar looks like beyond "makes sense." No
  real Quest with a UI has been built under the full system yet (the MVP
  predates this Guild) to validate a concrete protocol against. Worth a
  `guild-proposals.md` entry once a web-app Quest actually exercises this
  check, not guessed at now.
- **A breakpoint/responsive token scale** — "Design tokens" defines
  color, spacing, and typography scales but no breakpoint scale, since no
  Quest has surfaced a concrete responsive-layout requirement to validate
  one against.

**Conscious minimum-scope decisions**, by contrast — deliberately not yet
covered:
- **Design system / reusable component library** — the decision the
  master spec (section 11) already made and this Guild's Purpose restates
  rather than reopens: start with tokens only. A component (Button,
  Input, Card…) is only worth extracting into a design system once it
  repeats consistently across 2-3 Quests with a UI — the same
  generalization test used to promote a `guild-proposals.md` entry into a
  Guild rule (spec section 6). Revisit once that repetition is real, not
  before.
- **Dark mode / theming strategy** — no Quest has needed one yet. The
  default palette in "Default token values" above is itself dark-only
  (sourced from a dark-only app) — it is not this Guild taking a stance
  on light/dark theming, just the color values one real app happened to
  validate. A Quest needing a light theme, or both, still designs that
  strategy itself.
- **A wireframing/mockup tool or format** (Figma or equivalent) — the
  Quest Brief captures acceptance criteria against this Guild's baseline
  (see "Visual requirements in the Quest Brief"), not a visual mockup;
  no tool is standardized.
- **Lighthouse's Performance, Best Practices, and SEO categories** — only
  the Accessibility category is this Guild's concern (see "Accessibility
  baseline"); a performance budget is not opinionated here.

These are candidates for a future revision of this Guild once real Quests
surface a concrete need, not something to re-propose from scratch via
`guild-proposals.md` — the same generalization discipline the
Architecture, Security, and Data Guilds' own "Out of scope" sections
already apply to their deferred items.

## Enforcement maturity
The hardcoded-value scan in "Design tokens," the `jsx-a11y` rule
promotion and Lighthouse CI threshold in "Accessibility baseline," and
the file-presence check in "Accessibility documentation" were all
implemented directly as `automated`/`automated (custom)` above rather
than left as future candidates — each is a mechanical, script-able check,
the same reasoning the Data Guild applied to its point-in-time-recovery
flag and the AI/Agents Guild applied to its cross-guild forward-reference
scan. Of the rules that stay `agent-reviewed`, "Visual requirements in
the Quest Brief" has a partial near-term candidate: whether an acceptance
criterion *cites* this Guild by name (versus restating contrast/ARIA
requirements in prose) is a mechanical presence check, the same shape as
the Product/Ideation Guild's own vague-term lexicon scan for acceptance
criteria — well before the deeper judgment of whether the criterion draws
the baseline-versus-Quest-specific line correctly ever automates. The
screen-reader/keyboard spot check, by contrast, is a poor maturity
candidate: judging whether a resulting experience genuinely makes sense
to a screen-reader or keyboard-only user is exactly the kind of
real-usability judgment automated tooling structurally can't reach —
it stays a human/agent check by design, not by current tooling
limitation.
