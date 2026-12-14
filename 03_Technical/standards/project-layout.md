# Project layout and scratch output

Status: in use since 2026-12-13 across `C:\Development\Code`. Rule summary: [91_AI_INSTRUCTIONS/core/10-workflow.md](../../91_AI_INSTRUCTIONS/core/10-workflow.md).

## The code folder

```
C:\Development\Code\
├── AGENTS.md        shared rules for every assistant (CLAUDE.md imports it)
├── CLAUDE.md        @AGENTS.md
├── _shared\         gitignore-global, Clean-Stale.ps1
├── Python\  Steam\  Unity\  Web\  Windows\    one folder per kind of project
```

Projects sit one level down (`Windows\DeveloperDock`, `Web\FamilyDock`). `Web\Static Sites` is a single git repo holding many sites, each with its own `devdock.json`.

## Three git-ignored output folders

| Folder | What goes there | Goes stale after |
|---|---|---|
| `workbench/` | Scratch: probes, experiments, throwaway scripts, test clones, notes | 30 days without changes |
| `workbench/backups/` | Copies before risky changes, `<what>-<yyyy-mm-dd>[-<note>]` | Keep newest 3; older ones after 14 days |
| `artifacts/` | Output worth looking at: build logs, binlogs, screenshots, test reports | 14 days without changes |
| `deployments/` | Packages and publish output: MSIX, zips, installers, staging | Keep newest 3 |

- Create a folder only when first needed; prefer one subfolder per task (`artifacts/2026-12-13-ui-review/`).
- An empty file named `KEEP` (any extension) protects a folder from cleanup.
- Older projects may still have `temp`, `_backup_*` or `output` folders. Leave them unless asked to tidy up.

## Keeping them out of git and builds

- Global ignore: `git config --global core.excludesFile "C:/Development/Code/_shared/gitignore-global"` lists all three. Each repo's own `.gitignore` repeats them so the rule survives a clone elsewhere.
- .NET SDK projects compile every `.cs`/`.xaml` below them, so a root `.csproj` needs `DefaultItemExcludes` for the three folders.
- Vite and Angular bundle only what is imported; Unity imports only `Assets/` and `Packages/`. Nothing extra needed.
- A probe in `workbench/` that reuses project code links to it relatively (`..\..\Services\Foo.cs`).

## Clean-Stale.ps1

`C:\Development\Code\_shared\Clean-Stale.ps1` walks every project (max depth 4, skipping `node_modules`, `.git`, `Library`, `bin`, `obj`, `.vs`, `dist`, `build`, `Temp`, `.wrangler`, `.angular`, `.plastic`) and applies the table above.

- Default is a dry run. `-Apply` sends items to the Recycle Bin.
- A folder's age is the newest file inside it; an unreadable folder counts as fresh.
- Tunables: `-WorkbenchDays`, `-ArtifactDays`, `-KeepBackups`, `-BackupMinDays`, `-KeepDeployments`, `-Root`, `-MaxDepth`.
- Agents may run the dry run; only Andre approves `-Apply`.
