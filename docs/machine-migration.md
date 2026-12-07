# Moving to a new machine without losing token-usage data

Personal checklist, written 2026-12-06. The token-usage dashboard Quest
(not built yet) imports from Claude Code transcripts, which live only on
the local disk — not in Git, not in OneDrive.

## On the old machine — before switching

1. Push every Quest repository. In each one (e.g. `F:\Repos\storva`):
   `git status` and `git log @{u}..` — both must show nothing pending.
   guildhall was fully pushed on 2026-12-06 (`main`, tag `v0.8.0`).
2. Back up the transcripts (≈180 MB on 2026-12-06) outside `.claude`:

   ```powershell
   Compress-Archive -Path "$env:USERPROFILE\.claude\projects" `
     -DestinationPath "$env:USERPROFILE\OneDrive\claude-projects-backup.zip"
   ```

   This also carries Claude's memory for this repository
   (`projects\C--Users-renan-OneDrive-Documentos-GitHub-guildhall\memory\`).
3. If the dashboard Quest already exists by then, run its importer one last
   time and push its data file.

## On the new machine — before opening Claude Code

1. Raise transcript retention, so cleanup doesn't delete the restored
   files by their age. In `%USERPROFILE%\.claude\settings.json`:

   ```json
   { "cleanupPeriodDays": 365 }
   ```

2. Restore the transcripts:

   ```powershell
   Expand-Archive -Path "$env:USERPROFILE\OneDrive\claude-projects-backup.zip" `
     -DestinationPath "$env:USERPROFILE\.claude"
   ```

3. Clone the repositories at the **same paths** as before:
   `F:\Repos\storva` and `C:\Users\renan\OneDrive\Documentos\GitHub\guildhall`.
   Claude Code names each transcript folder after the project path
   (`F:\Repos\storva` → `f--Repos-storva`), so a different path (or a
   different Windows user name) starts a new folder and Claude's memory for
   that project is not found.

## For the dashboard Quest

Add this to the answers given to Herald in `/quest-embark` (point 5, known
constraints), so a future path change doesn't split a Quest's data:

> Transcripts for one Quest may come from more than one folder (new machine
> or new path). The importer identifies the Quest by the `cwd` field /
> repository name, not by the folder name under `~/.claude/projects`.
