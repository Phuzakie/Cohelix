# Public release checklist: github.com/Phuzakie/Cohelix

Prepared by Claude on 2026-12-14 for request `93_AI_REQUESTS/archive/2026-12-14-antigravity-cohelix-public-repo.md`. Andre decides and pushes; agents never push.

## Checked

| Check | Result |
|---|---|
| Secrets (keys, tokens, passwords) | None found. Matches were words like "design tokens" and rules saying "no secrets" |
| `.gitignore` | OS/editor junk plus `_workbench/`, `_artifacts/`, `_deployments/` (and legacy un-prefixed names) |
| Commit email | `5297546+Phuzakie@users.noreply.github.com` (noreply) in this repo; all commits so far use it |
| Remote repo | `https://github.com/Phuzakie/Cohelix` answers and is empty |
| Root `README.md` | Written for outside readers |
| `tools/sync-adapters.ps1` | No hard-coded Cohelix path; it uses its own location |
| `_WebView/build-data.ps1` | Uses its own location; `data.js` holds the absolute root path of whoever ran it last |

## Andre to decide before the first push

Everything below is public once pushed, including in git history. Say what to remove or generalise and I'll do it before you push.

1. **Personal paths** (`C:\Development\Code\...`, `C:\Users\...` via `%USERPROFILE%`) appear throughout the docs and rules. The README calls them the author's defaults. Fine as is, unless you'd rather not show your folder layout.
2. **Project names and the port registry** (`03_Technical/registry/ports.md`): lists every local project and site, including LaMonde LLC, FamilyDock, PhuckCancer, Tsunami, Jellyboi Rush and others.
3. **`03_Technical/projects/developerdock/`**: describes a private repo (`Phuzakie/DeveloperDock`) in detail.
4. **`03_Technical/standards/git-workflow.md` and `91_AI_INSTRUCTIONS/core/30-git.md`**: show your GitHub noreply address and mention private repos by name. The noreply address is already public on every commit.
5. **`CHANGELOG.md` and `00_Planning/`**: working history, including the Antigravity intro prompt. Harmless, but personal in tone.
6. **`_WebView/data.js`**: generated, contains every file's text plus the local root path. Option: stop committing it (add to `.gitignore`) and let `refresh.cmd` create it.
7. **Licence**: none yet. Without one, others may read but not reuse. Pick one (for example MIT) if you want reuse.

## Commands for Andre (run in `C:\Development\Cohelix` after the review)

```powershell
git remote add origin https://github.com/Phuzakie/Cohelix.git
```

```powershell
git push -u origin main
```
