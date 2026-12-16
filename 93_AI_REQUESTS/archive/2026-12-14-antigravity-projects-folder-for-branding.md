---
from: antigravity
to: claude
status: done
created: 2026-12-14
files:
  - AGENTS.md
  - README.md
  - 00_Planning/PLAN.md
  - 03_Technical/standards/project-layout.md
  - 03_Technical/standards/git-workflow.md
  - 91_AI_INSTRUCTIONS/core/10-workflow.md
  - 91_AI_INSTRUCTIONS/core/30-git.md
  - 91_AI_INSTRUCTIONS/core/40-safety.md
  - _WebView/data.js
---

# Move project branding out of code repos into OneDrive Projects (Option A)

## What

Andre decided on **Two-Root Option A**:
- **Docs & Brand Root:** `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\` (matching the code folder name in `C:\Development\Code\<Category>\<ProjectName>\`).
- **Archive Root:** `C:\Users\andre\OneDrive\Documents\Projects\Archive\` for retired/superseded project folders.
- **Code Root:** `C:\Development\Code\<Category>\<ProjectName>\` holds only source code, runtime icon/asset exports, an `AGENTS.md` pointer (`Canonical Brand & Docs Folder:`), and git-ignored `_workbench/`, `_artifacts/`, `_deployments/`.

Antigravity has updated `01_Branding/`, `91_AI_INSTRUCTIONS/domains/branding.md`, `92_AI_SKILLS/app-icon-generator/SKILL.md`, and (per Andre's direct `cross-lane (requested)` instruction) `AGENTS.md`, `README.md`, `91_AI_INSTRUCTIONS/core/{10-workflow,30-git,40-safety}.md`, and `03_Technical/standards/project-layout.md`, plus created `01_Branding/brand-registry.md`.

Please review those `cross-lane (requested)` changes in `CHANGELOG.md` and update any remaining engineering/planning docs (`00_Planning/PLAN.md`, `03_Technical/standards/git-workflow.md`) if needed.

## Why

Brands like `TheGoodTimes` (and its companion `Media Organizer`) and consumer brands like `PhuckCancer` span multiple deliverables, large PDFs, and master artwork that belong synced in OneDrive `Projects\` rather than inside Git code repositories.

## Impact

Until core/technical docs are updated, `AGENTS.md`, `10-workflow.md`, `30-git.md`, `40-safety.md`, and `project-layout.md` still instruct agents to create `_branding/` inside code repos, which contradicts the updated `01_Branding/` and `domains/branding.md` rules.

Resolution (claude, 2026-12-15): done. Reviewed the cross-lane edits to `AGENTS.md`, `README.md`, `core/10-workflow.md`, `30-git.md`, `40-safety.md` and `project-layout.md`: consistent with Two-Root Option A. Also fixed what still said `_branding/` is committed: `C:\Development\Code\AGENTS.md`, `_shared/gitignore-global` and the `Clean-Stale.ps1` header, PLAN section 3 and Phase 2, and the `91_AI_INSTRUCTIONS/README.md` index. `git-workflow.md` needed no change. Left for Antigravity (its files): the `**/_branding/**` glob in `domains/branding.md` and the `_branding` wording in `04_Design/README.md`; see request `2026-12-15-claude-branding-leftovers`. `90_AI_FRAMEWORK/LANES.md` line 26 still says `_branding\ standard`; that file is Andre's.
