# ADR 0015: Stack profiles, one per Quest

## Status

Accepted 2026-12-22 — implementation in progress (see "Steps").

## Context

Core Guilds are installed in every Quest, but several of them
(Architecture, Code Style, Testing/QA, Ops/Infra, Monitoring, Data) mix
principles with rules for one stack: Next.js, Vercel, Prisma. Two
problems follow:

- A `cli` or `script` Quest installs, and its agents read, rules it
  cannot use, and gets no guidance for its own stack.
- `type` stands in for the stack. A web app on another framework or
  host has no place, although its type is `web-app`.

Any fix must not make agents read more files than they need.

## Decision

- **Guilds hold principles; a stack profile holds the stack.** Test for
  each rule: if it names a framework, library, host or folder of one
  stack, it belongs in the profile. Content is moved, never duplicated.
- **A profile is up to three files**, split by who reads them:

  | File | Holds | Read by |
  | --- | --- | --- |
  | `build.md` | framework, folders, lint, naming, persistence | Loremaster, Artificer, Warden |
  | `test.md` | test tools and how each layer is tested | Sentinel; Artificer at scaffold |
  | `ship.md` | CI, host, monitoring, rollback | Quartermaster; Artificer at scaffold |

  `ship.md` is absent when the Quest has no deploy target. Detail needed
  only on a trigger (lint config, offline) is an extra file of the
  profile, indexed in the file its reader opens.
- **Source `stacks/<id>/`, installed as `guilds/stack/`.** Only the
  chosen profile is copied, always to the same path, so agent templates
  name one path and never have to find out which stack applies.
- **`type` and stack are separate choices.** `init --stack=<id>` picks
  the profile and the lock records it. Defaults: `nextjs-vercel` for
  `web-app` and `api`, `custom` for the others. `update` applies
  the same defaults to a lock with no stack.
- **`custom` means the Quest owns its profile.** Loremaster writes
  `guilds/stack/` and `update` never overwrites it. A profile enters
  guildhall when a second Quest needs that stack, not in advance.
- **New type `mobile`**, for apps shipped through app stores: core
  Guilds, UX/Frontend, the deploy Guilds and Quartermaster. First,
  UX/Frontend's browser-only rules move to the web profile.
- **No new version number.** Profiles ship under `guildhallVersion`.
  Each file is limited to 200 lines, enforced by `check`.

## Alternatives rejected

- **One annex per type in each Guild** — multiplies files (Guilds times
  types) and still equates type with stack.
- **"If web-app" sections inside the Guilds** — every agent reads every
  variant.
- **One file per profile** — Quartermaster would read component naming,
  and Sentinel would read deploy rules.

## Consequences

- An agent reads, in general, one more short file, and the Guilds
  shrink by what moved out. Expected token use: similar for web Quests,
  lower for the others. To be measured, not assumed.
- Conditional Guilds stay: UX/Frontend still depends on `type`.

## Steps

(1) This ADR and the spec; (2) CLI: `--stack`, install, lock, `check`,
tests; (3) `build.md` from Architecture and Code Style; (4) `test.md`
from Testing/QA; (5) `ship.md` from Ops/Infra and Monitoring, and the
Prisma/Vercel Postgres part of Data and the browser rules of UX/Frontend
into the profile; (6) agents and skills read `guilds/stack/`; type
`mobile`; (7) validate on storva, which must keep the same rules, and on
`pantry-planner-mobile` (Expo, `custom`).

Steps 2 to 6 are released together: a version between them would leave
Quests with rules missing or agents pointing at files not installed.
