# /quest-embark — Naming note

> Reference file of `.claude/skills/quest-embark/SKILL.md`. Read when:
> editing or renaming this skill.

## Naming note
This skill is invoked as `/quest-embark`, not `/embark` or `/quest`. In
Claude Code, a project skill's slash-command name comes from its
directory name (`.claude/skills/<dir>/SKILL.md` → `/<dir>`), not from
this file's `name:` frontmatter — that field only sets the display label
shown in skill listings. This is the same rule the retired `/quest-flow`
skill's own "Naming note" documented, and the same rule `/quest-forge`'s
and `/quest-ship`'s own SKILL.md files restate for themselves. Keep the
directory name `quest-embark` if this file is ever moved or copied.
