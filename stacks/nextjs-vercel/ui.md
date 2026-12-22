# Stack profile: Next.js on Vercel — UI in the browser

> Read when: building, testing or reviewing UI, or scaffolding its
> checks. How this stack meets the UX/Frontend Guild and its annex
> `interaction-patterns.md`, which hold the rules.
> Evidence: storva (2026-11/12) unless a rule names quest-ledger.

## Accessibility checks
- `eslint-plugin-jsx-a11y`, on top of `eslint-config-next`, which bundles
  a basic version of it: the rules below go from warn to error through an
  ESLint override added at scaffold.
- `axe-core`, through `vitest-axe` or equivalent, inside the component
  test files. In jsdom it cannot check contrast.
- Lighthouse CI Accessibility score on the PR's Vercel Preview URL (CI
  step 11). Its other categories are not gated on.
- **Alt text** — every image has `alt`, or `alt=""` when decorative.
- **Semantic HTML** — `<button>` and `<a href>`, never a `<div>` with a
  click handler; one `<h1>` per page, no skipped heading level.
- **Form labels** — a `<label>` (`htmlFor`/`id`), `aria-label` or
  `aria-labelledby`.
- **ARIA** — no redundant, conflicting or invalid role or attribute;
  required properties are present when a role needs them.
> Enforcement: automated — the lint job, the unit-test job and step 11.

## Tokens
- `typography.fontFamily`: `-apple-system, BlinkMacSystemFont,
  "Segoe UI", Roboto, Helvetica, Arial, sans-serif`.
- In `/styles/controls.ts`, the scan for literals skips the standard
  visually-hidden technique (`1px`, `-1px`, `clip`).

## Form controls that reflect URL state
An uncontrolled control (`defaultValue`) that shows URL state is keyed on
that state, or a same-route reset (a "clear" link, paging) does a full
navigation. Why: a `next/link` to the same route reuses the tree, so the
control keeps the old value. Each keyed control gets a re-render test in
both directions (none to active, active to none, switch), which catches
a shared or constant key (quest-ledger).
> Enforcement: agent-reviewed.

## Interaction patterns
- **Modals** — a native `<dialog>` opened with `showModal()`, which makes
  the rest of the page inert and fires `cancel` on Escape. jsdom may lack
  `showModal()`: stub it in tests, or give the component a small fallback.
- **Unavailable while focused** — `aria-disabled="true"`, with
  `aria-describedby` for the reason. Native `disabled` would drop focus to
  `<body>`; it is for every other case.
- **Reordering** — native `<button>`s; the new position goes to a polite
  live region.
- **Accessible names** — visually hidden text never starts with
  punctuation: the computed name becomes `Move up , Bench press`. If a
  separator is needed, use an `aria-label` that starts with the visible
  text.
- **Icons** — `aria-hidden="true"`, no title. The name of an icon-only
  control is an `aria-label` or hidden text on the control. Named imports
  in the wrapper, so a barrel or dynamic import can't pull the whole set
  into the bundle (size budget: `build.md`, "Client vs Server
  Components").
- **Fixed and sticky bars** — the page's padding adds the matching
  `env(safe-area-inset-*)`; the same size is set as
  `scroll-padding-<edge>` on the scrolling element while the bar is shown.
  Check at 320 CSS px wide: jsdom can't see the overlap.
- **Decimal inputs** — `inputMode="decimal"`.
> Enforcement: agent-reviewed — Warden, with the tests the annex asks for.
