## Proposal: Git hooks should find Node when run from a GUI client

**Guild**: Code Style ("Commits") and Ops/Infra ("Regression gates") —
the hooks are installed with `husky`, per `stacks/nextjs-vercel/ship.md`.

**Context**: The `commit-msg` hook of calculator-quest failed in GitHub
Desktop on Windows because the hook didn't see the full PATH. It was
worked around by committing from the terminal or with `--no-verify`,
which skips the hook altogether. ADR 0003 recorded the fix as still
open. The `pre-push` hook, added later, would run in the same
environment.

**Proposed rule**: The scaffold ships its `husky` hooks with the PATH
fix in place, so they run the same from a GUI client and a terminal.

**Evidence**: calculator-quest, 2026-08-25 — ADR 0003, "Context" and the
last line of "Consequences". The exact PATH fix was not recorded there,
so it has to be confirmed on Windows before it becomes a default.

**Where the fix can live**: Husky's own docs ("Node Version Managers and
GUIs") put it in `~/.config/husky/init.sh`, on each developer's machine,
because the Node path differs per machine. A path committed in the hook
would only suit one machine. So the likely rule is a documented
one-time setup step, not a hard-coded PATH export.

**Generalization test**: Any Quest with local hooks whose developer
commits from a GUI client can hit it, whatever the app does.

**Status**: accepted 2026-12-30 as a one-time step per machine —
`stacks/nextjs-vercel/ship.md`, "Hooks in a GUI client" (guildhallVersion
0.1.60).
