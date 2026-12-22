# Architecture Guild

> Applies to: all Quests
> Scope: principles, for any stack. The Quest's own stack (framework,
> folder names, lint config) is its profile, `guilds/stack/build.md`
> (ADR 0015); read the two together.
> Status: active

## Purpose
Defines how a Quest is structured internally, independent of what the Quest
does: default stack, folder layout, layering rules, and the type-safety
guarantee that layering depends on. This Guild is foundational to several
others that already assume it — the Testing/QA Guild's 80% coverage
threshold is scoped to `/lib` specifically because this Guild defines `/lib`
as pure logic; the Data Guild's generated client keeps `/lib` code
type-safe against the schema specifically because this Guild requires
TypeScript. This Guild also closes the Ops/Infra Guild's "Type check"
pipeline step (previously an open gap in that Guild) — see "Type checking"
below. Consulted by Loremaster during architecture design — part of
`/quest-embark`, alongside the Data Guild (AI/Agents Guild,
"Orchestration model — three Quest-phase skills") — and by any agent
facing a scaffold or structural decision throughout a Quest's lifetime.
Where the Architect's own design output is saved is not this Guild's rule
to define — see the AI/Agents Guild's "Standard agent output locations"
(Loremaster row) for that.

## Rules

### Annexes
Rules needed only in specific situations live in `guilds/architecture/`; read
an annex when its trigger applies. A reference to a section of this
Guild by name resolves to the file below.

- **`codemap.md`** — writing or reviewing `docs/codemap.md` or
  `docs/architecture.md`: format, "Features", size.
- **`external-dependencies.md`** — the Quest depends on a not-yet-built
  external application or service. Sections: "External dependencies —
  mocking and the integration contract".
- **`stack-profile.md`** — writing the Quest's own profile (`custom`).
- **`scope-and-maturity.md`** — proposing a change to this Guild.
  Sections: "Out of scope", "Enforcement maturity".
- **`changelog.md`** — this Guild's version history.

### Extensibility over premature optimization at `/quest-embark`
Architecture is designed once per Quest, by Loremaster, inside
`/quest-embark` — before any feature has a Feature Brief (AI/Agents
Guild, "Orchestration model — three Quest-phase skills"). At that point,
only the loose, one-to-two-sentence entries in `docs/feature-backlog.md`
exist (Product/Ideation Guild, "Feature backlog format"); the detailed
scope, acceptance criteria, and edge cases for any given feature aren't
written until that feature's own `/quest-forge <feature>` invocation,
which may happen long after `/quest-embark` and in whatever order the
developer chooses, not an order the backlog itself fixes. Architecture
decided as if the backlog were already fully specified is architecture
decided on information that doesn't exist yet.
- **Favor extensibility over optimizing for the features already known
  in detail.** At `/quest-embark` time, that's usually none of them — the
  backlog is intentionally shallow. A structural choice that's
  technically cleaner for one specific, well-understood feature but
  closes off directions the backlog otherwise gestures at is the wrong
  trade at this stage.
- **Data models should not assume a closed set of use cases.** Prefer
  shapes that can absorb a new backlog entry as a new table, relation, or
  field rather than a redesign — e.g. a more generic entity with a
  `type` discriminator over a hand-tailored table per anticipated
  feature, when the backlog names several loosely related feature ideas
  that plausibly share a shape. This does not override the Data Guild's
  own modeling conventions — it's a bias to apply within them.
- **Avoid rigid couplings that only make sense for the first feature
  actually implemented.** The first `/quest-forge` invocation after
  `/quest-embark` will inevitably be the one the architecture gets tested
  against first; that doesn't make it the architecture's only intended
  consumer. A module boundary, a fixed enum, or an API shape that
  hard-codes assumptions true only of that first feature is exactly the
  premature optimization this rule warns against.
- **Flag it in `docs/architecture.md` when a decision might need
  revisiting.** When Loremaster makes a call it isn't fully confident
  will hold once a specific backlog entry is detailed, it says so
  explicitly in the document itself — not only in conversation — naming
  which decision, and, where identifiable, which backlog entry could be
  the one that forces a revisit. A later `/quest-forge` invocation that
  hits exactly that flagged tension has a documented reason to route the
  conflict back through the same channel this Guild already uses for any
  other architecture deviation (see "Default stack" below), instead of
  silently working around it or silently overriding the original design.
- **This is a bias, not a mandate to over-engineer.** Extensibility for a
  backlog that's still just one-to-two-sentence entries is about leaving
  reasonable room, not designing a maximally generic system against every
  conceivable future feature — that would be its own premature-
  optimization mistake, just aimed at flexibility instead of performance.
  Loremaster still exercises judgment about how far "reasonable room"
  extends for a given backlog.
> Enforcement: agent-reviewed — whether a given decision actually favored
> extensibility, versus over-fit a specific feature or over-engineered
> for a hypothetical one, is a judgment call; `/quest-embark`'s human
> Checkpoint (AI/Agents Guild) is the backstop, and a flagged decision
> that turns out wrong at a later `/quest-forge` is a `guild-proposals/`
> candidate if the same shape would recur across Quests.

### Default stack
- A Quest has one stack, described by its profile in `guilds/stack/`.
  The CLI installs the default profile for the Quest's `type`; with no
  default (`custom`), the Quest writes its own.
- No separate backend service unless the Quest Brief explicitly requires
  one: use what the stack already offers for server-side logic, and avoid
  the operational overhead of a second deployable service.
- A stack other than the type's default is only justified when the Quest
  Brief states a specific technical reason the default doesn't fit — the
  same "stated reason, not silent default" pattern the Data Guild uses
  for its own database choice. That choice, or the choice of a `custom`
  stack, is flagged explicitly at `/quest-embark`'s Checkpoint rather
  than decided unilaterally (AI/Agents Guild, Architect's decision
  authority).
> Enforcement: agent-reviewed — whether a stated deviation is actually
> justified is a judgment call.

### Folder structure
Every Quest separates these roles; the stack profile names the folder of
each one.
- **Pure logic** — business rules (functions, calculations), with no UI
  and no UI-framework imports. The Testing/QA Guild's 80% coverage
  threshold is scoped to it, and the Data Guild's generated client keeps
  it type-safe. Sub-folders that wrap a platform API or a data store are
  allowed, under the same import rule.
- **UI or entry points** — screens, routes, components or commands.
- **Shared test helpers** — `/testing`, only when suites share helpers or
  fakes (Testing/QA Guild, "File organization"). Tests themselves sit
  next to the source file they test, per that same rule.

Guilds write `/lib` for the pure-logic folder, and `/components` and
`/app` for the UI. Where the profile names other folders, read those.
> Enforcement: automated (custom) — a setup script checks that the
> profile's required folders exist after scaffold.

### Separation of concerns
Business logic must live in the pure-logic folder (`/lib`), never directly
inside the UI. The UI imports the logic; the logic never imports the UI.
- **Why**: keeps logic testable independent of rendering — validated
  directly in the MVP (master spec, section 9), where separating pure
  logic from UI eased both implementation and test generation. It's also
  what makes the Testing/QA Guild's `/lib`-scoped coverage threshold
  meaningful in the first place: coverage on pure functions is a real
  signal, coverage on rendering-heavy UI code is a much weaker one, which
  is why that Guild does not impose the same blanket threshold there.
> Enforcement: automated — the stack profile's module-boundary check fails
> CI when pure logic imports from the UI (Code Style Guild, "File size,
> function size and module boundaries"). Logic written directly inside a
> component is still agent-reviewed (Warden).

### Codebase map and module granularity
Every Quest, of any `type`, keeps `docs/codemap.md`: a short index of
its modules, what each one is responsible for, and what it depends on.
Agents read the map before exploring code, then open only the modules
their task touches and the modules that depend on them, instead of
reading the whole tree. Format: annex `codemap.md`.
- **Ownership**: Loremaster writes the first map at `/quest-embark`,
  from the architecture it designed (planned modules count). Artificer
  updates it in the same change that adds, moves, renames or removes a
  module, or changes what a module depends on — at the scaffold and in
  every `/quest-forge` run. Warden fails the review when the map and the
  code disagree (a module missing from the map, a path that no longer
  exists, an undeclared dependency).
- **Granularity**: a module is a folder with one responsibility, which
  its map row states in one line. If that line needs "and", the module
  is a candidate to split. Files and functions stay under the Code
  Style Guild's size limits; a file near its limit is split by
  responsibility, never by cutting it at an arbitrary line.
- **Size**: the map is capped at 150 lines (AI/Agents Guild, "Size
  limits for agent-read markdown"). When it nears that, list parent
  folders instead of every sub-module; never drop the "Depends on"
  column to save room.
> Enforcement: automated (custom) for size (`guildhall check`);
> agent-reviewed (Warden) for whether the map matches the code. A
> script that checks every path in the map exists is the next maturity
> candidate. Evidence: guildhall, 2026-12-01 — no Guild covered code
> structure or file size; developer decision to give it to the existing
> agents instead of a new one (ADR 0008).

### Type checking
Closes the Ops/Infra Guild's "Type check" pipeline step, which defines
*where* `tsc --noEmit` runs in CI but explicitly left the rule itself
unclaimed.
- TypeScript runs in `strict` mode (`"strict": true` in `tsconfig.json`)
  for every Quest that uses TypeScript — this is not optional or left to
  per-Quest configuration. With another language, the stack profile names
  its type checker, in the strictest mode the project can hold.
- **Why this Guild, not Code Style**: the Code Style Guild owns linting
  and formatting — surface-level conventions that don't change program
  behavior. Type strictness is different: it's what makes this Guild's
  own layering guarantees (pure `/lib`, a typed boundary between `/lib`
  and the UI, the Data Guild's typed client) actually enforceable
  at compile time instead of just a convention agents are trusted to
  follow. Ownership follows the guarantee it backs.
- The check itself (`tsc --noEmit`) executes as its own CI job — that
  remains the Ops/Infra Guild's pipeline to define (run order, what
  blocks a deploy); this Guild owns only the rule that types must be
  checked and how strictly.
> Enforcement: automated — `tsc --noEmit` as a CI job (Ops/Infra Guild's
> pipeline), failing the build on any type error. `strict: true` presence
> in `tsconfig.json` is checked by a scaffold-time script.

### Persistence decisions
Whether a Quest needs a database at all is decided during architecture
design, inside `/quest-embark`, by Loremaster, consulting this Guild
together with the Data Guild — not by this Guild alone, and not
automatically for every Quest. This Guild does not restate the Data
Guild's own standards (database choice, ORM, migrations, modeling
conventions) — see that Guild for those. The Architect's decision
authority itself — what it can decide unilaterally versus what needs to
be flagged at the Checkpoint — is defined by the AI/Agents Guild and is
not redefined here. Because this decision is made before any feature has
a Feature Brief, it's exactly the kind of call "Extensibility over
premature optimization at `/quest-embark`" above governs — see that rule
for what favoring extensibility means concretely for data-model choices.
> Enforcement: agent-reviewed — see the AI/Agents Guild's "Agent roles
> and decision authority" for the Architect's authority boundary.

## Proposal log
Proposals affecting this Guild are tracked per-Quest in `guild-proposals/`
and reviewed via the `review-proposals` CLI command. See the master spec,
section 6.

## Changelog
See `guilds/architecture/changelog.md`.
