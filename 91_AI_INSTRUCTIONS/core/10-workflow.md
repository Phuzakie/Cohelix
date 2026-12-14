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

## Two-Root Rule for project branding & docs

Project branding, guides, master icons, and non-code docs live in `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\` (matching the code folder name; see [01_Branding/project-branding-layout.md](../../01_Branding/project-branding-layout.md) and [01_Branding/brand-registry.md](../../01_Branding/brand-registry.md)). Never create `_branding/` inside a code repo; code repos hold only runtime exports (`favicon.ico`, `icons/`, `apple-touch-icon.png`, `og-share.png`, `site.webmanifest`) and a `Canonical Brand & Docs Folder:` pointer in `AGENTS.md`.

## AI-managed project folders (underscore rule)

All AI-managed scratch/output folders at a code project root start with a leading underscore (`_`):

- `_workbench/`: scratch, probes, experiments, throwaway scripts, test clones, notes (git-ignored).
- `_workbench/backups/<what>-<yyyy-mm-dd>[-<note>]`: copies made before risky changes (git-ignored).
- `_artifacts/`: output worth looking at (logs, screenshots, test reports, previews; git-ignored).
- `_deployments/`: packages and publish output (MSIX, zips, installers, staging folders; git-ignored).
- Create these only when needed, one subfolder per task (never create empty placeholder folders). Put an empty `KEEP` file in anything inside `_workbench/`, `_artifacts/`, or `_deployments/` that must survive cleanup.
- Never invent other scratch folders (`temp`, `.tmp`, `output`, `_backup_*`). Older projects may still have legacy un-prefixed `workbench/`, `artifacts/`, or `deployments/` folders: leave them unless asked to tidy up, and use `_`-prefixed names for all new folders.
- When you finish, delete scratch you made that has no further use, or say what you left and where.

## Cleanup

- You may run `C:\Development\Code\_shared\Clean-Stale.ps1` (dry run) and report the list.
- Never run it with `-Apply`, and never delete backups or anything in these folders, without Andre's OK.
