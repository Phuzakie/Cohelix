---
id: workflow
title: Workflow and project hygiene
scope: always
globs: []
agents: all
owner: claude
version: 1
---

# Workflow and project hygiene

Source: rules in `C:\Development\Code\AGENTS.md` and practice on DeveloperDock (2026-12). Details: [03_Technical/standards/project-layout.md](../../03_Technical/standards/project-layout.md).

## Build and test

- After each change, build to confirm it compiles. Don't run test suites or app self-checks (`--verify`) unless Andre asks or the change is about to be pushed. *Why: quick iterations on small changes.*
- When a change breaks a test's expectations, update the test anyway; run it before the push.
- Run the full tests before pushing to GitHub.

## Each project is self-contained

- Everything a project produces stays inside its own folder. Never create sibling folders or loose files next to a project.
- Run tools (`npm`, `dotnet`, `wrangler`) from inside the project folder so their caches land there.

## Where non-source output goes

- `workbench/`: scratch, probes, experiments, throwaway scripts, test clones, notes.
- `workbench/backups/<what>-<yyyy-mm-dd>[-<note>]`: copies made before risky changes.
- `artifacts/`: output worth looking at (logs, screenshots, test reports, previews).
- `deployments/`: packages and publish output (MSIX, zips, installers, staging folders).
- Create these only when needed, one subfolder per task. Put an empty `KEEP` file in anything that must survive cleanup.
- Never invent other scratch folders (`temp`, `.tmp`, `output`, `_backup_*`).
- When you finish, delete scratch you made that has no further use, or say what you left and where.

## Cleanup

- You may run `C:\Development\Code\_shared\Clean-Stale.ps1` (dry run) and report the list.
- Never run it with `-Apply`, and never delete backups or anything in these folders, without Andre's OK.
