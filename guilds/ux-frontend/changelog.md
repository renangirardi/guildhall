# UX/Frontend Guild — Changelog

> Annex of `guilds/ux-frontend.md` (see its "Annexes" index). Read when:
> tracing why a rule changed. Not part of the rules; newest first.
> A section cited as "above" or "below" may live in `guilds/ux-frontend.md` or
> another annex; its "Annexes" index says where.

- **0.1.10** (2026-12-22) — Principles only (ADR 0015): the browser tools
  and techniques, and "Form controls that reflect URL state", moved to the
  stack profile (`ui.md`).
- **0.1.9** (2026-12-20) — `interaction-patterns.md`: "Icons" (decorative
  icons hidden, one wrapper) and "Fixed and sticky bars" (reserved size and
  scroll padding, WCAG 2.4.11). From storva.
- **0.1.8** (2026-12-14) — new "Form controls that reflect URL state". From
  quest-ledger.
- **0.1.7** (2026-12-14) — "Design tokens": a display constant shared by
  components lives in the shared format module. From quest-ledger.
- **0.1.6** (2026-12-14) — "Color contrast": each token pair a named unit-test
  row; "Accessibility documentation": scores name the routes they cover.
  From storva.
- **0.1.5** (2026-12-03) — New annex `interaction-patterns.md`. New
  `borderStrong` role; the `border` gap became a table of every failing
  default pair; `/styles/controls.ts` allowed and scanned. From storva.
- **0.1.4** (2026-12-01) — Wording only: references to the retired
  numbered flow ("development flow step N") now name the skill or agent.
- **0.1.3** (2026-12-01) — Split into a core file plus annexes in
  `guilds/ux-frontend/`, listed in the core file's new "Annexes" section. No
  rule changed. Evidence: the file was over the 250-line limit.
- **0.1.2** (2026-08-25) — Documented that the default `border` token
  (`#3f3f46`) does not clear the 3:1 non-text contrast floor
  "Accessibility baseline (WCAG AA)" requires against `background`
  (`#18181b`) — flagged in "Default token values" rather than changing
  the shipped value. Evidence: calculator-quest, step 6 (Artificer).
  Tracked under the shared `guilds/manifest.json` version — see the root
  `CHANGELOG.md` and the README's "Adding or editing a guild" section for
  the versioning convention.
