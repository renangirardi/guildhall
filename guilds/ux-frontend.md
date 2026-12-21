# UX/Frontend Guild

> Applies to: `web-app` Quests — any Quest with a visual interface a user
> interacts with directly.
> Not applicable to: `api`, `cli`, and `script` Quests — none of these
> render a UI, so there is nothing for a token scale or an accessibility
> rule to apply to. Matches this Guild's `appliesTo: ["web-app"]` entry in
> `guilds/manifest.json`.
> Status: active

## Purpose
Defines the objective, checkable baseline a Quest's UI must meet: a
design-tokens file that replaces loose hardcoded values, and a WCAG
accessibility baseline that is mostly machine-checkable. Per the master
spec's own framing (section 10), this is the conditional Guild with the
most automation potential — most of what "good UI" would otherwise be a
vague, agent-reviewed judgment call is instead reduced here to a value
either sourced from a token file or not, and a WCAG check either passing
or not.

This Guild deliberately does **not** define a design system or reusable
component library — that decision was made in the master spec (section
11) and is restated, not reopened, in "Out of scope" below. It closes two
forward references other Guilds left pointing here:
- The Architecture Guild's own "Out of scope" deferred "UI component/
  design system standard" to this Guild once active. This Guild's answer
  is the conscious decision above, not a new standard — Architecture's
  boundary (it stops at the Client/Server Component split, not visual
  component structure) still holds.
- The Product/Ideation Guild's own "Out of scope" deferred "UI/wireframe
  or visual requirements in the Brief" here. "Visual requirements in the
  Quest Brief" below is the concrete rule that closes it: this Guild
  supplies the objective baseline a Brief's acceptance criteria can point
  at, the same way an acceptance criterion can already point at the
  Security Guild's input-validation rule instead of restating it.

This Guild does not restate what other Guilds already own: the Code Style
Guild's component-naming and file conventions apply unchanged to any
`.tsx` file this Guild's rules also touch; the Testing/QA Guild's UI-layer
testing rule (Testing Library, one test per stateful/interactive
component) is where this Guild's accessibility assertions get added, not
a separate test layer.

Consulted by the Builder agent during implementation (the
`/quest-embark` scaffold and `/quest-forge`) for token conformance and
the accessibility baseline, and by the QA agent when generating UI
tests (`/quest-forge`) for the accessibility
assertions this Guild requires inside those same test files.

## Rules

### Annexes
Rules needed only in specific situations live in `guilds/ux-frontend/`; read
an annex when its trigger applies. A reference to a section of this
Guild by name resolves to the file below.

- **`default-tokens.md`** — scaffolding or changing design tokens.
  Sections: "Default token values".
- **`interaction-patterns.md`** — modals, reorderable lists, controls
  that become unavailable, per-row action names, icons, fixed and
  sticky bars, decimal inputs, auto-saved forms.
- **`scope-and-maturity.md`** — proposing a change to this Guild.
  Sections: "Out of scope", "Enforcement maturity".
- **`changelog.md`** — this Guild's version history.

### Design tokens
Colors, spacing, and typography are objective values sourced from one
file, never loose literals scattered across components — this is what
makes "no hardcoded values" a mechanical check instead of a style
preference.
- **File**: `/styles/tokens.ts`, plain TypeScript — no React import, no
  styling-library dependency, so choosing one isn't implicitly forced by
  where the file lives. It exports five `as const` objects:
  - `colors` — at minimum a `background`, `surface`, `text`,
    `textMuted`, `border`, `borderStrong`, `primary`, `danger`,
    `success`, and `warning` role. Roles, not raw swatches — a component references `colors.text`,
    never a hex value directly.
  - `spacing` — a fixed numeric scale (e.g. `xs`/`sm`/`md`/`lg`/`xl`/
    `2xl`), used for margin, padding, and gap instead of an arbitrary
    pixel value chosen per component.
  - `typography` — a font-family stack and a type scale (e.g. `xs`
    through `2xl`) pairing a font size with a line height.
  - `radius` — a fixed border-radius scale, by role rather than by size
    letter (see "Default token values" below for why this shape differs
    from `spacing`/`typography`).
  - `sizing` — currently a single `touchTarget` value; the minimum
    height/width of any pressable/interactive element.
- **Shared control styles** are allowed, not required: one
  `/styles/controls.ts` exporting composite styles (a primary button, an
  input) built from `tokens.ts` values. The scan below covers it too,
  except the standard visually-hidden technique (`1px`, `-1px`,
  `clip`). Styles only; components stay out of scope.
- This Guild standardizes the **shape** of `tokens.ts` and that it's the
  single source of truth. Unlike an earlier revision of this rule, the
  values below are not left fully open per-Quest — "Default token values"
  gives every Quest a concrete starting palette and scale, sourced from a
  real, developer-validated app rather than invented; a Quest may still
  deviate (see that section's closing note).
- No hardcoded color, spacing, font, radius, or sizing value in `/app` or
  `/components` — a hex/`rgb()`/`hsl()` literal, a raw pixel/rem spacing
  value in an inline style or CSS file, a font-family/font-size literal,
  a `border-radius` literal, or a minimum-dimension literal on a
  pressable element (e.g. `minHeight: 48`), not sourced from `tokens.ts`,
  is the same class of violation regardless of which of the five exports
  it should have come from.
> Enforcement: automated (custom) — a script (or a small custom ESLint
> rule) scans `/app`, `/components` and `/styles/controls.ts` for hardcoded color, spacing,
> typography, radius, and sizing literals outside `tokens.ts`, the same
> regex-heuristic shape as the Code Style Guild's Portuguese-stopword
> scan and the Security Guild's `NEXT_PUBLIC_` name check. The file's
> required shape (the five exports and their minimum keys) is checked by
> a scaffold-time script; whether a chosen palette or scale is *good* is
> not this Guild's concern.

A display constant (a label, a placeholder) used by more than one
component lives in the shared format module, never in one of the
components, so sibling views don't import each other (quest-ledger).
> Enforcement: agent-reviewed.

### Form controls that reflect URL state
An uncontrolled control (`defaultValue`) that shows URL state is keyed on
that state, or a same-route reset (a "clear" link, paging) does a full
navigation. Why: a `next/link` to the same route reuses the tree, so the
control keeps the old value. Each keyed control gets a re-render test in
both directions (none to active, active to none, switch), which catches
a shared or constant key (quest-ledger).
> Enforcement: agent-reviewed.

### Accessibility baseline (WCAG AA)
Automated checks, run via `eslint-plugin-jsx-a11y` (layered on top of the
Code Style Guild's `eslint-config-next`, which already bundles a basic
version of it — this Guild promotes the specific rules below from warn to
error via an ESLint override added at scaffold time) and `axe-core`
(asserted inside the same component test files the Testing/QA Guild's UI-
layer rule already requires, via `vitest-axe` or equivalent):
- **Color contrast** — 4.5:1 minimum for normal text, 3:1 for large text
  (18pt+, or 14pt+ bold) and UI components, checked against `tokens.ts`
  color pairs (axe in jsdom cannot check it): each pair the Quest relies
  on is a named row in a unit test of the token module, with one shared
  WCAG ratio helper. Pairs that fail in the default palette: annex
  `default-tokens.md`.
- **Alt text** — every image has meaningful `alt` text, or an explicit
  `alt=""` for a genuinely decorative one. Never omitted.
- **Semantic HTML** — interactive elements use their native tag
  (`<button>`, `<a href>`), not a `<div>` with a click handler; one `<h1>`
  per page, with no skipped heading levels.
- **Form labels** — every input has an associated `<label>` (explicit
  `htmlFor`/`id`) or `aria-label`/`aria-labelledby`. Never a placeholder
  alone.
- **ARIA roles** — no redundant, conflicting, or invalid role/attribute
  usage; required ARIA properties are present when a role needs them.
- **Lighthouse CI Accessibility score ≥ 90** — run against the PR's
  Vercel Preview deployment URL (Ops/Infra Guild's "Environment strategy"
  already provisions one per PR at no extra setup). This Guild owns the
  rule and the threshold; *where* the check runs in the pipeline is the
  Ops/Infra Guild's to define, the same ownership split the Architecture
  Guild's "Type checking" rule already established with that Guild — see
  that Guild's updated "CI/CD pipeline" for the added step.
- This Guild's stake in Lighthouse CI is the Accessibility category only.
  The Performance, Best Practices, and SEO categories it also reports are
  not gated on here (see "Out of scope").

Manual check, not automatable:
- **Screen-reader / keyboard-only spot check** — for any genuinely new
  interactive pattern shipped (a form, a modal, a custom dropdown — not a
  Quest's tenth button using an already-verified pattern), the Builder or
  Reviewer does one real pass with a screen reader (e.g. VoiceOver,
  Narrator) and keyboard-only navigation. Automated tooling above catches
  structural issues (a missing label, a bad role) but not whether the
  resulting experience actually makes sense read aloud or reached by tab
  order alone.
> Enforcement: automated — `eslint-plugin-jsx-a11y` overrides run as part
> of the existing Lint CI job (Code Style/Ops-Infra Guild); `axe-core`
> assertions run as part of the existing unit-test CI job (Testing/QA
> Guild); Lighthouse CI is a new job (Ops/Infra Guild pipeline). The
> screen-reader/keyboard spot check is agent-reviewed — judging whether a
> pattern is genuinely new, and whether the resulting experience is
> actually usable, isn't mechanical.

### Accessibility documentation (`accessibility.md`)
Every Quest gets a scaffolded `docs/accessibility.md`, the same way it
gets a `README.md` (Documentation Guild) and a `docs/quest-brief.md`
(Product/Ideation Guild) — a per-Quest artifact, not a guildhall file.
- Points at this Guild's WCAG baseline above rather than restating it —
  same discipline the README's "Quest Brief link" rule already uses to
  avoid a second copy that can drift.
- Logs the Lighthouse CI Accessibility score history (or a link to where
  CI records it), each score naming the routes it covers, plus the routes
  not audited yet; and every manual screen-reader/keyboard spot check
  performed: what pattern was tested, with what tool, and the outcome.
- Personal-project scale, matching the Documentation Guild's own
  incident-doc discipline: one markdown file, no ceremony beyond what
  future-you needs to trust the baseline was actually checked.
> Enforcement: automated (custom) — a scaffold script generates the file
> with these sections in place; a CI check can verify it still exists.
> Whether a spot-check log entry is genuinely present for a new
> interactive pattern is agent-reviewed.

### Visual requirements in the Quest Brief
Closes the Product/Ideation Guild's "UI/wireframe or visual requirements
in the Brief" item.
- A Quest Brief's acceptance criteria (Product/Ideation Guild format) may
  reference this Guild's rules directly instead of restating them — e.g.
  "the signup form meets the UX/Frontend Guild's contrast and label
  rules" rather than spelling out a contrast ratio in prose. This is the
  same cross-guild-reference pattern that Guild's own acceptance-criteria
  rule already demonstrates with the Security Guild's input-validation
  example.
- Anything beyond this Guild's objective baseline — a specific visual
  identity, a particular layout, "how it should feel" — is Quest-specific
  and belongs in the Brief's Scope section, not standardized here. This
  Guild draws the line between what must always hold (its own baseline)
  and what's particular to one Quest (the Brief); it does not itself
  produce wireframes or mockups, and no wireframing tool or format is
  chosen (see "Out of scope").
> Enforcement: agent-reviewed — the Product agent applies this split when
> drafting a Brief's acceptance criteria (Herald, `/quest-embark` and `/quest-forge`); the
> Builder and Reviewer confirm the shipped UI actually meets the baseline
> during implementation and review (Artificer and Warden).

## Proposal log
See the master spec, section 6.

## Changelog
See `guilds/ux-frontend/changelog.md`.
