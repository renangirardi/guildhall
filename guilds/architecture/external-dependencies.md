# Architecture Guild — External dependencies

> Annex of `guilds/architecture.md` (see its "Annexes" index). Read when:
> the Quest depends on another application or service that is not
> built yet (mocks and `docs/integration-contract.md`).
> A section cited as "above" or "below" may live in `guilds/architecture.md` or
> another annex; its "Annexes" index says where.

## External dependencies — mocking and the integration contract
A Quest sometimes depends on another application or service that does
not exist yet — the canonical case is a frontend Quest that needs a
backend API nobody has built, but the same shape applies to an API
Quest calling another API, or a CLI Quest calling a service — the
mechanism below is the same regardless of which side of the dependency
this Quest is on. Herald surfaces this at `/quest-embark`'s intake round
(Product/Ideation Guild, "Vision Mode intake," point 5, "Known
constraints") when the developer states it up front; Loremaster is the
one who decides what to do about it, the same authority split
"Persistence decisions" above already uses for the Data Guild.

**Why this can't wait for the dependency to exist**: this Guild already
requires favoring extensibility over information that doesn't exist yet
at `/quest-embark` ("Extensibility over premature optimization" above).
A Quest that can't even run locally until a second, unbuilt application
is finished violates that principle at the most basic level — the
developer can't test *anything* until both halves exist. Mocking the
dependency is what keeps this Quest independently runnable and testable
the whole time the other one doesn't exist yet.

**Default mocking strategy — static fixtures, not network
interception**:
- Fixture data lives at `mocks/`, a single top-level directory at the
  Quest root — not nested inside `/lib` or `/app` — so a human looking
  for "what data is this thing pretending to have" finds it in one
  obvious place without hunting. Plain JSON or TypeScript modules, no
  mock server process to run alongside the Quest.
- A thin data-access wrapper in `/lib` (this Guild's existing pure-logic
  layer) is what actually reads `mocks/` — real UI or API-route code
  never imports from `mocks/` directly, the same layering discipline
  "Separation of concerns" above already requires for business logic
  generally. The wrapper switches between fixture data and a real
  network call based on whether the dependency's base URL is configured
  (via `.env.example`, per the Ops/Infra Guild's existing convention) —
  mocks are the fallback for a dependency that isn't reachable yet, not
  a second permanent code path maintained forever alongside the real one.
- **Why fixtures over a network-interception library** (e.g. MSW): this
  Guild already defaults to the least machinery that solves the problem
  — no separate backend service unless justified ("Default stack"
  above), the stack's own server-side option over a standalone service by default. A
  personal-scale Quest's dependency needs are almost always representable
  as static request/response pairs; a library that intercepts real
  network calls solves a harder problem (streaming responses, stateful
  interaction sequences) most Quests don't have. Needing one anyway is a
  stated-reason deviation from this default — same "stated reason, not
  silent default" pattern as "Default stack" — flagged explicitly at
  Loremaster's own Checkpoint (AI/Agents Guild, "Per-agent Checkpoints"),
  not chosen silently.

**The integration contract — `docs/integration-contract.md`**: documents
exactly what the other application must implement for this Quest to run
against the real thing instead of `mocks/`. Written incrementally, the
same "deliberately incomplete at first" discipline `docs/
feature-backlog.md` already uses:
- **Skeleton, at `/quest-embark`** — Loremaster creates the file with a
  title, a one-paragraph statement of why this Quest depends on the
  other one (adapted from the Quest Brief), and an empty running list of
  required operations. Nothing more — the concrete operations aren't
  known until specific features are forged, same reason
  `docs/architecture.md` itself favors extensibility over deciding
  things this early.
- **Filled in per feature, at `/quest-forge`** — Artificer adds an entry
  each time a feature it's implementing needs something from the
  dependency it hasn't documented yet: what the operation is for, its
  exact request/response shape, error cases, and any auth or header
  assumption. This entry is written from the *same* shape as the
  fixture data Artificer adds to `mocks/` for that feature — the fixture
  is the executable version of what the contract entry describes, and
  the two must never drift apart. Warden's review (Testing/QA and
  Security checklist, per feature) checks this: a feature that touches
  the dependency but only updated one of the two is incomplete, the same
  as a feature missing required test coverage. A contract test per
  entry checks the fixture against the type the code consumes (Ops/Infra
  Guild, "Regression gates").
- **Written for a future `/quest-embark`, not just as a spec** — each
  entry gives enough context (what the operation is *for*, not only its
  shape) that a developer could hand this file to Herald as the "idea"
  input when they later start a Quest for the dependency itself, and
  Herald's intake round would mostly be confirming what the contract
  already states rather than starting from nothing. A bare
  OpenAPI-style stub with no surrounding context does not satisfy this —
  the contract is meant to bootstrap a Quest Brief, not just describe an
  interface.
- **Split when it reaches its size limit** — once
  `docs/integration-contract.md` would pass its limit (AI/Agents Guild,
  "Size limits"), each operation's entry moves to
  `docs/integration-contract/<operation>.md` and the core file keeps one
  pointer line per operation (quest-ledger).
> Enforcement: automated (custom) — a scaffold-time script checks
> `mocks/` and `docs/integration-contract.md` exist when Herald's intake
> flagged an external dependency, the same shape as the "Folder
> structure" check above. Whether a given fixture and its matching
> contract entry actually describe the same shape is agent-reviewed —
> Warden's per-feature check is the backstop, same posture as every
> other Warden-enforced rule this Guild doesn't automate directly.
