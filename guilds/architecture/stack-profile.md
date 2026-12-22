# Architecture Guild — Writing a stack profile

> Annex of `guilds/architecture.md` (see its "Annexes" index). Read when:
> `stack` in `.guildhall-lock.json` is `custom` and Loremaster writes or
> completes `guilds/stack/`. ADR 0015; not yet proven on a real Quest.

## What it is
How this Quest's stack meets the Guilds: tools, commands, folder names.
The Quest owns it, and `guildhall update` never changes it. It holds no
principle a Guild already states, and never loosens one: a Guild rule the
stack can't meet is a deviation for the Checkpoint, not a profile line.

## Files
At most 200 lines each, lines within 100 characters. Agents look for the
section names in quotes, so keep them exact.

- **`build.md`** (always)
  - "Read only when needed": index of extra files, each with its trigger.
  - "Framework", "Folders" (which folder is the pure-logic one that Guilds
    call `/lib`, and which are the UI), "Module boundaries" (the tool),
    "Lint and format", "Naming".
  - "Persistence", if any: engine, migrations, backup.
  - "Security defaults": what reaches the user's device, and which
    variable names are exposed there.
- **`test.md`** (always)
  - "Running the suite": the quiet command, the coverage one, and the
    runner's expected-failure marker (Guilds write `it.fails`).
  - "Tools", "Setup", "Coverage", "Layers".
- **`ship.md`** (only with a deploy target)
  - "CI commands", by the step numbers of the Ops/Infra Guild. A step the
    stack has no tool for is listed as such.
  - "Host": what a preview and production are here, and what the
    developer does by hand (e.g. an app-store submission).
  - "Environment variables", "Logs, metrics and alerts", "Rollback".
- **`ui.md`** (only with a UI) — accessibility tools, the font value, and
  how native controls meet the UX/Frontend Guild.

## How to write it
- New project: the most conservative tool for each need, with its reason.
- Existing project: the tools it already uses. A missing one is proposed
  at the Checkpoint, not written as if it were installed.
- Name only commands and packages you confirmed in the project or its
  documentation; mark the rest `(to confirm)`.
> Enforcement: agent-reviewed — the developer approves the profile at
> Loremaster's Checkpoint; `guildhall check` enforces the size.
