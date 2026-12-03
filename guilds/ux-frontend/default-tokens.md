# UX/Frontend Guild — Default token values

> Annex of `guilds/ux-frontend.md` (see its "Annexes" index). Read when:
> scaffolding or changing design tokens.
> A section cited as "above" or "below" may live in `guilds/ux-frontend.md` or
> another annex; its "Annexes" index says where.

## Default token values
`tokens.ts` is not scaffolded empty. This Guild ships a concrete default
palette and scale, extracted from a real Expo/React Native + NativeWind
app whose visual identity the developer had already built and validated
in production use — not guessed at, the same "a rule is promoted from
real evidence, not speculation" discipline used everywhere else in this
project (see the master spec, section 6, and this Guild's own "Design
system / reusable component library" line in "Out of scope"). A Quest
scaffold starts with these values already in `tokens.ts`; nothing here
requires copying them by hand.

- **`colors`** (hex, source app's dark-only palette — see "Dark mode /
  theming strategy" in "Out of scope"):
  `{ background: "#18181b", surface: "#27272a", text: "#f4f4f5",
  textMuted: "#a1a1aa", border: "#3f3f46", borderStrong: "#71717a",
  primary: "#2563eb", danger: "#991b1b", success: "#16a34a", warning: "#ca8a04" }`
  - Every role above maps to a color the source app actually uses for
    that purpose (its primary action buttons, its destructive/danger
    button variant, its "mark complete" success action) — **except**
    `borderStrong` (below) and `warning`: the source app has no warning role anywhere in its UI. The
    value above is the closest available color in that app's palette
    (the accent used for its "Market" section), not a role that app
    actually treats as a warning. Flagged here, not silently promoted as
    equally evidenced — the next Quest that needs a real warning state
    (a destructive-but-not-yet-confirmed action, a stale-data notice) is
    the first real evidence for this specific role, the same way any
    other gap in this project waits for a real instance before it's
    trusted as more than a placeholder.
  - `borderStrong` is not from the source app: it was added because
    `border` fails the 3:1 floor, and chosen by measured contrast. Use
    it whenever an edge is what marks a component's boundary (an input
    outline, a secondary button). Evidence: storva, 2026-12.
  - **Pairs that fail "Accessibility baseline (WCAG AA)"** in this
    palette, measured. Never rely on them; values are kept as shipped:

    | Pair | Contrast | Floor |
    |---|---|---|
    | `border` on `background` / `surface` | 1.70 / 1.43 | 3 (edge) |
    | `danger` on `background` / `surface` | 2.13 / 1.79 | 4.5 (text) |
    | `primary` on `background` / `surface` | 3.43 / 2.88 | 4.5 (text) |
    | `primary` on `surface` | 2.88 | 3 (edge) |
    | `text` on `success` | 3.00 | 4.5 (text) |
    | `text` on `warning` | 2.67 | 4.5 (text) |

  - Pairs to use instead: `borderStrong` edges (3.67 on `background`,
    3.08 on `surface`); error messages as `text` on a `danger` surface
    (7.56), never `danger`-colored text; `text` on `primary` (4.70).
- **`spacing`** (px): `{ xs: 4, sm: 8, md: 16, lg: 24, xl: 32, "2xl": 48 }`
  — the source app's own spacing values (margin, padding, gap) fall
  cleanly on this scale in every component read; nothing in between was
  observed.
- **`typography`**:
  - `fontFamily`: the system default font stack, not a bundled custom
    font — the source app never loads one (no `expo-font`/`useFonts`
    usage). This is a platform translation, not an invented value: the
    source app's actual decision ("use the platform's native font, ship
    nothing extra") carries over as-is; only the syntax changes for a web
    target, since a Next.js Quest has no equivalent to React Native's
    `System` font identifier. The concrete default is the standard
    system-ui stack: `-apple-system, BlinkMacSystemFont, "Segoe UI",
    Roboto, Helvetica, Arial, sans-serif`.
  - Type scale (`fontSize`/`lineHeight`, px): `{ xs: [12, 16],
    sm: [14, 20], md: [16, 24], lg: [18, 28], xl: [20, 28],
    "2xl": [24, 32] }` — a 1:1 match with the source app's own
    `text-xs`…`text-2xl` usage (NativeWind resolves to the same default
    Tailwind type scale a Next.js Quest's Tailwind config would). One
    larger size (`text-3xl`, a single page-title heading) was observed
    but only once, in one component — not promoted into the base scale,
    the same "not a value used once" bar this Guild already applies
    elsewhere.
- **`radius`** (px) — an extension to the token *format* this Guild
  defines, not just a value fill-in. The source app has no single
  `borderRadius` scalar; it has a genuinely consistent **role-based**
  pattern repeated across dozens of components: one radius for
  pressable controls, a larger one for cards/inputs/containers, a larger
  one still for modals and bottom-sheet-style surfaces, and a pill radius
  for circular icon buttons and progress bars. That's consistent enough,
  and general enough, to pass this Guild's own promotion test (would this
  hold for any Quest with a UI, not just this one app) — most
  component-driven UIs distinguish "control" from "card" from "sheet"
  radii the same way. `{ control: 6, surface: 8, sheet: 12, pill: 9999 }`.
- **`sizing`** (px) — also a format extension, evidenced more thinly than
  `radius`: the source app consistently sizes every pressable/interactive
  element (its primary Button, its icon-only buttons) to a 48px minimum
  height/width. That number isn't idiosyncratic to this app either — it
  matches the minimum touch-target size both Apple's and Google's mobile
  platform guidelines recommend, which is why it's promoted as a default
  rather than held back as a one-app coincidence despite the smaller
  number of distinct components it was observed in. `{ touchTarget: 48 }`.

**Deviation**: these are defaults, not a permanent requirement. A Quest
may ship a different palette, scale, or set of radius/sizing values when
its Quest Brief states a specific technical or visual-identity reason the
defaults don't fit — the same "stated reason, not silent default"
discipline the Architecture Guild's "Default stack" and the Data Guild's
"Default database" rules already use. What stays fixed either way is the
*shape*: whatever values a Quest chooses still live in `tokens.ts`, as
these same five exports, referenced by role — not the specific hex codes
or pixel numbers above.
> Enforcement: the shape and the hardcoded-value scan above are
> `automated (custom)`, unchanged by this section. Whether a stated
> deviation in a Quest Brief is genuinely justified is `agent-reviewed`,
> the same judgment call the Architecture and Data Guilds' own deviation
> clauses already require.
