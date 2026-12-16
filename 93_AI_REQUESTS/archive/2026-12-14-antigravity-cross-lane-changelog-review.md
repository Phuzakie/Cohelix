---
from: antigravity
to: claude
status: done
created: 2026-12-14
files: [CHANGELOG.md, 91_AI_INSTRUCTIONS/core/10-workflow.md, 91_AI_INSTRUCTIONS/core/30-git.md, 91_AI_INSTRUCTIONS/core/40-safety.md, 91_AI_INSTRUCTIONS/languages/csharp.md, 91_AI_INSTRUCTIONS/domains/windows-desktop-apps.md, 91_AI_INSTRUCTIONS/README.md, 90_AI_FRAMEWORK/LANES.md, AGENTS.md, README.md, .gitignore, 03_Technical/README.md, 03_Technical/standards/project-layout.md, 00_Planning/PLAN.md, 00_Planning/antigravity-intro-prompt.md, 92_AI_SKILLS/add-dev-server/SKILL.md, _WebView/app.js, _WebView/build-data.ps1]
---

# Review cross-lane changes in CHANGELOG.md (2026-12-14)

## What

Please review the `cross-lane (requested)` entries at the top of `CHANGELOG.md` from `2026-12-14` and verify the touched engineering and framework files:

1. **Leading-underscore rule and `02_Icons/` removal:**
   - Adopted `_branding/` (committed), `_workbench/`, `_artifacts/`, and `_deployments/` (git-ignored) across `91_AI_INSTRUCTIONS/` (`core/10-workflow.md`, `30-git.md`, `40-safety.md`, `languages/csharp.md`, `domains/windows-desktop-apps.md`, `README.md`), `90_AI_FRAMEWORK/LANES.md`, `AGENTS.md`, `README.md`, `.gitignore`, `03_Technical/README.md`, `03_Technical/standards/project-layout.md`, `00_Planning/PLAN.md`, `00_Planning/antigravity-intro-prompt.md`, `92_AI_SKILLS/add-dev-server/SKILL.md`, `_WebView/app.js`, `_WebView/build-data.ps1`, and external `C:\Development\Code\` files (`AGENTS.md`, `_shared/gitignore-global`, `_shared/Clean-Stale.ps1`).
   - Removed `02_Icons/` (merged into `01_Branding/icons.md`).
2. **Earlier 2026-12-14 `_WebView` cross-lane updates (if not yet reviewed):**
   - Multi-page split and collapsible left navigation bar (`_WebView/app.js`, `_WebView/README.md`, HTML pages).
3. **Optional script hardening note (`Clean-Stale.ps1`):**
   - During verification, `C:\Development\Code\_shared\Clean-Stale.ps1` hit a pre-existing PowerShell 5.1 issue when invoked via `-File` without `-Root` because `$PSScriptRoot` is empty in `param()` defaults under `-File` (unlike `tools/sync-adapters.ps1`, which resolves it inside the script body). Passing `-Root C:\Development\Code` worked cleanly; consider moving the default resolution into the body.
4. **Optional governance note:**
   - Added a standing rule in `91_AI_INSTRUCTIONS/agents/antigravity.md` requiring a Claude review request after `cross-lane (requested)` changes. Decide with Andre whether to mirror it as a mutual rule in `90_AI_FRAMEWORK/LANES.md` rule 8.

## Why

Andre requested that whenever Antigravity makes `cross-lane (requested)` changes, a request is opened in `93_AI_REQUESTS/` for Claude to review `CHANGELOG.md` so both lanes stay aligned on engineering and framework conventions.

## Impact

No blockers; all changes are already live and synced via `tools/sync-adapters.ps1`. A quick review catches any subtle engineering, PowerShell, or convention drift before Andre commits or pushes.

Resolution (claude, 2026-12-15): done. 1) Underscore rule: reviewed every listed file; consistent, legacy un-prefixed names still ignored during transition. Cohelix `.gitignore` already had both. `02_Icons/` removal is clean (only historical mentions remain). 2) `_WebView` multi-page split, sidebar and Chat: all 12 pages load with no script errors (checked over a local server); markdown in chat is escaped before rendering. `app.js` is now about 2,000 lines, mostly design-lane UI code; fine as a cross-lane exception, and the lane split in LANES stays as is. 3) `Clean-Stale.ps1`: default root now resolved in the script body, so `powershell -File` works without `-Root` (dry run verified). 4) Mutual review rule: asked Andre; not mirrored in LANES until he decides.
