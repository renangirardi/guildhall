# guildhall

Core repository of the AetherForge system: guild standards and
agent-orchestration templates, distributed as an installable,
zero-dependency CLI.

## Install (local, no npm registry needed)

```bash
cd guildhall
npm link
```

This makes the `guildhall` command available globally, pointing at this
local checkout.

Without a local checkout (e.g. in a Quest's CI), run a tagged version
straight from GitHub — the repository must be readable from there:

```bash
npx --yes github:renangirardi/guildhall#v0.10.0 check .
```

Every CLI version bump gets a matching `v<version>` git tag;
`.guildhall-lock.json` records the `cliVersion` a Quest was set up with.

## The Quest workflow

A **Quest** is a project scaffolded by this CLI. Once initialized, it's
driven by Claude Code skills: three phases, run in this order, plus
`/quest-adopt` for code that already exists:

| Phase | Skill | Cardinality |
| --- | --- | --- |
| Quest foundation (vision, architecture, scaffold) | `/quest-embark` | Once per Quest |
| Detail + build one feature | `/quest-forge <feature>` | Repeatable, once per feature |
| Publish | `/quest-ship` | Repeatable, on demand |
| Adopt existing code, or bring a Quest up to date after `update` | `/quest-adopt` | Instead of `/quest-embark`, or after each `update` |

Each skill hands work to a fixed sequence of agents (Herald, Loremaster,
Artificer, Sentinel, Warden, Quartermaster, Scribe), each consulting the
relevant Guild docs, with a human checkpoint after every agent step. The
full spec — terminology, the three-phase model, the Guild-proposal
mechanism, enforcement rules — lives in [`docs/spec.md`](docs/spec.md)
(Portuguese). Guild/agent-template version history is in
[`CHANGELOG.md`](CHANGELOG.md).

## Usage

Initialize a new Quest with the guilds and agent-orchestration templates
relevant to its type:

```bash
guildhall init ./my-quest --type=web-app
```

Quest types currently recognized: `web-app`, `api`, `mobile`, `cli`,
`script` (see `guilds/manifest.json` for which guilds apply to each).

`--stack=<id>` picks the stack profile (ADR 0015), a folder of `stacks/`.
Default: `nextjs-vercel` for `web-app` and `api`, `custom` for the others.
With `custom` the Quest writes its own `guilds/stack/`, and `update` never
touches it. To change it later, edit `stack` in `.guildhall-lock.json` and
run `update`; any value but `custom` replaces `guilds/stack/`.

This installs, into `./my-quest`:

- `guilds/` — the Guild docs that apply to this quest type, plus the
  stack profile in `guilds/stack/`.
- `.claude/agents/` and `.claude/skills/` (`quest-embark`, `quest-forge`,
  `quest-ship`, `quest-adopt`) — the agent-orchestration templates described above,
  plus `.claude/quest-manifest.json` (the full agent manifest, for
  skills to read `appliesTo` at runtime).
- `.guildhall-lock.json` — records the installed guild/agent versions,
  quest type and stack, so `update` knows what to refresh.
- `guild-proposals/` and `process-gaps/` — each a folder with a
  `README.md` index, for agents to log candidate Guild rules and
  out-of-scope findings as the Quest progresses, one file per entry
  (ADR 0012).
- `docs/feature-backlog.md`, `docs/codemap.md` and `docs/features/` —
  scaffolded empty, populated by the agents in `/quest-embark` and
  `/quest-forge`.

`init` writes nothing, and lists the conflicts, if it would overwrite an
existing Guild, agent or skill path. In a directory that already has a
lock, use `update`.

Update an existing Quest to the latest guildhall version (guilds, agent
templates, and skills):

```bash
guildhall update ./my-quest
```

It installs whatever the current version ships for the Quest's type,
removes agents and skills guildhall once installed and has retired (never
your own), creates missing living files without touching existing ones,
migrates a pre-0.11 `guild-proposals.md` or `process-gaps.md` into its
folder (one file per entry, old archive in `archive/legacy.md`; it only
removes the old files after writing the new ones), and prints the
markdown check as a report.

To run one guildhall agent on another model in this Quest only, don't
edit its file — `update` overwrites it. Add an override to
`.claude/quest-manifest.json` and run `update`, which keeps it from then on
(remove it and run `update` again to go back to the template's model):

```json
"modelOverrides": { "artificer": "opus" }
```

`update` stops without changing anything if an override names an agent
the Quest doesn't have or a value that isn't a model name or id. See
`guilds/ai-agents.md`, "Agent model choice".

Review proposals logged by agents across one or more Quests:

```bash
guildhall review-proposals ./my-quest ./another-quest
```

Prints each Quest's open entries in `guild-proposals/` (candidate Guild
rules) and `process-gaps/` (real findings an agent judged out of its
scope to act on or propose right now — see
`guilds/ai-agents/proposals-and-gaps.md`) in separate sections;
`archive/` is skipped. Promotion of a proposal into an actual guild file
is always manual — this command only surfaces proposals and process gaps
for human review, per the master spec (section 6).

Check that every markdown file agents read stays within its size limit
(works on guildhall itself and on an installed Quest):

```bash
guildhall check ./my-quest
```

Exits with an error listing each file over its line limit or with lines
over 100 characters — see `guilds/ai-agents.md`, "Size limits for
agent-read markdown" — and each agent file (`.claude/agents/`, your own
included) whose frontmatter declares no `model:` — "Agent model choice".

## Adding or editing a guild

1. Edit or add a file under `guilds/`.
2. Register it in `guilds/manifest.json` with `id`, `file`, `type`
   (`core` | `conditional`), and `appliesTo` (quest types).
3. Bump `version` in `manifest.json`.
4. Existing Quests stay on their locked version until `guildhall update`
   is run against them.

Every rule inside a guild file should carry an `Enforcement:` tag
(`automated`, `automated (custom)`, or `agent-reviewed`) — see the master
spec, section 10.

## Releasing a new CLI version

Needed whenever `bin/cli.js` or `package.json` changes what the CLI does
or ships. Quests' CI runs `npx github:renangirardi/guildhall#v<version>`,
so a version that isn't tagged — or is tagged on the wrong commit —
breaks or misleads every Quest pinned to it.

1. Bump `version` in `package.json` and both `version` fields in
   `package-lock.json` (semver: new command or behavior → minor; fix →
   patch).
2. Add the entry to `CHANGELOG.md` (`**`bin/cli.js`** (`package.json`
   `A` → `B`)`) and update the versions in `docs/spec.md`, section 1.
3. Run `npm test` and `node bin/cli.js check` — both must pass.
4. Commit. The tag goes on the **last** commit of the version, so finish
   every change for it first.
5. Tag that commit: `git tag -a vX.Y.Z -m "guildhall CLI X.Y.Z"`.
6. Push the commit, then the tag by name: `git push origin main` and
   `git push origin vX.Y.Z` (not `--tags`, which pushes every local tag).
7. Check it resolves: `git ls-remote --tags origin` lists `vX.Y.Z`, and
   `npx --yes github:renangirardi/guildhall#vX.Y.Z check .` runs.

A tag already pushed is never moved: if it's wrong, release a new
patch version instead.
