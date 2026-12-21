# UX/Frontend Guild — Interaction patterns

> Annex of `guilds/ux-frontend.md` (see its "Annexes" index). Read when:
> briefing, building, testing or reviewing a modal, a reorderable list, a
> control that can become unavailable, per-row actions, icons, a fixed or
> sticky bar, a decimal input or an auto-saved form.
> Evidence for every rule: storva (2026-11/12), one Quest so far.

These are behavior rules, not components: no shared component library is
implied (see "Out of scope").

## Modals
- A modal is a native `<dialog>` opened with `showModal()`, which makes
  the rest of the page inert and fires `cancel` on Escape.
- In a destructive dialog, initial focus goes to the safe action.
- On close, focus returns to the control that opened it.
- jsdom may lack `showModal()`: stub it in tests, or give the component
  a small fallback.
> Enforcement: agent-reviewed — Warden; tests assert initial focus and
> focus return.

## Controls that become unavailable while focused
A control that is, or is about to be, focused when it becomes
unavailable uses `aria-disabled="true"`, a guard in its handler and a
muted style. Native `disabled` would drop focus to `<body>`. Typical
cases: a stepper at its bound, a reorder button at the end of the list,
a picker row that becomes "Added", a button that a closing dialog
returns focus to.
- `aria-describedby` states the reason when it isn't obvious.
- Tests cover both the no-op and that focus is kept.
- Native `disabled` is for every other case: the control is not focused
  and focus is not returning to it, or its action moves focus elsewhere.
> Enforcement: agent-reviewed — Warden, plus the tests above.

## Reordering a list
- Each row has native `Move up` and `Move down` buttons, touch-target
  sized, whose accessible names include the item.
- At the ends they follow "Controls that become unavailable while
  focused" above.
- Focus stays on the moved item's button, and a polite live region
  announces the new position.
- Drag and drop is an optional addition, never the only way.
> Enforcement: agent-reviewed — Warden; tests cover focus and the
> announcement.

## Accessible names with extra context
When hidden text adds context to a control's name (WCAG 2.5.3):
- It comes after the visible label, never in the middle of it:
  `Move up, Bench press`, not `Move Bench press up`. Feature Briefs
  write names in this form.
- Visually hidden text never starts with punctuation: the computed name
  becomes `Move up , Bench press`. If a separator is needed, use an
  `aria-label` that starts with the visible text.
> Enforcement: agent-reviewed — tests query controls by accessible name.

## Icons
- An icon next to a text label, or inside an icon-only control, is
  decorative: `aria-hidden="true"`, no title. An icon-only control
  takes its accessible name on the control (`aria-label` or hidden
  text), never from the icon.
- An icon library is imported in one wrapper component only, with
  named imports, so a barrel or dynamic import can't pull the whole set
  into the bundle (size budget: Architecture Guild, "Client vs Server
  Components").
Evidence: storva, `ui-icons-navigation`, 2026-12-14.
> Enforcement: agent-reviewed — Warden; tests query controls by
> accessible name, which a leaked icon name breaks.

## Fixed and sticky bars
An element fixed or sticky to a viewport edge (header, toolbar, progress
or player bar, banner) would cover the last content, and the control
that focus or `scrollIntoView` brings to that edge (WCAG 2.4.11, Focus
Not Obscured). So it:
1. takes its size along that edge from one constant (tokens), with no
   text that grows it past that size;
2. has the page reserve that size, plus the matching
   `env(safe-area-inset-*)`, as padding on that edge;
3. sets the same value as `scroll-padding-<edge>` on the scrolling
   element while it is shown;
4. is checked by hand at 320 CSS px wide with its longest content, since
   jsdom can't see the overlap.
The Feature Brief states the size and the padding as a criterion.
Evidence: storva, `session-progress-bar` and `rest-timer-countdown`,
2026-12-15/16.
> Enforcement: agent-reviewed — Warden checks the constant is shared by
> the bar, the padding and the scroll padding.

## Decimal inputs
- Accept `.` or `,` as the decimal separator, at most one of them in a
  value, with `inputMode="decimal"`: a phone's keyboard follows the
  device locale, not the UI language.
- Thousands separators are not accepted. `1,234` therefore means 1.234,
  so the field also needs a range check (Security Guild, "Input
  validation").
- Values are displayed with the UI language's separator.
> Enforcement: automated — `/lib` unit tests of the parser cover both
> separators and a value with two; agent-reviewed for the rest.

## Auto-saved forms
A form with no submit writes values as the user works. The Feature Brief
states when it writes (e.g. on change, or on blur and before actions)
and what happens to values that are valid only in passing while typing.
- Every value is validated before it is written, with the schema a
  submit would use.
- An invalid value is shown with its inline message and never persisted:
  the stored record holds the last valid value.
- An action that commits the record (finish, publish, close) is refused
  while a field is invalid, and focus moves to the first invalid field.
- A draft whose save failed survives blur and blocks commit actions.
- Screen state is keyed by record id, so no draft reaches another
  record.
- A write-failure test exercises blur and the commit action, not only
  the error message.
> Enforcement: agent-reviewed — Warden, plus tests for the invalid,
> failed-save and record-change cases.
