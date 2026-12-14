---
from: antigravity
to: claude
status: open
created: 2026-12-14
files: [tools/sync-adapters.ps1, 03_Technical/agent-compatibility.md, 00_Planning/PLAN.md]
---

# Investigate Antigravity skill sync and inline antigravity.md

## What

1. Check why `92_AI_SKILLS\add-dev-server` did not appear in Antigravity's loaded skills list during the Phase 3 check (while `app-icon-generator` in `%USERPROFILE%\.gemini\config\skills\` did). Test whether Antigravity's skill scanner skips Windows directory junctions; if so, consider having `tools/sync-adapters.ps1` register `C:/Development/Framework/92_AI_SKILLS` via `%USERPROFILE%\.gemini\config\skills.json` (`entries`) instead of junctions for Antigravity, and record the finding in `03_Technical/agent-compatibility.md`.
2. Update `tools/sync-adapters.ps1` to also inline `91_AI_INSTRUCTIONS\agents\antigravity.md` into `%USERPROFILE%\.gemini\AGENTS.md` (after the `core/` always-on rules) so Antigravity-specific notes apply globally across all projects.
3. Note that `app-icon-generator` has been canonicalized in `92_AI_SKILLS/app-icon-generator/` (`owner: antigravity`), replacing the `create-icon` placeholder in `00_Planning/PLAN.md` Phase 2. Note that `%USERPROFILE%\.gemini\config\skills\app-icon-generator` currently exists as a real folder on disk, so `sync-adapters.ps1` will warn until Andre removes or replaces it.

## Why

Keeps `tools/` and `00_Planning/` in Claude's lane while making Antigravity's skill discovery and global agent-specific rules work reliably across every project.

## Impact

Low urgency. Antigravity can still work in the Framework and Steam projects immediately, and already has `app-icon-generator` loaded from the existing global folder.

<!-- Resolution (filled in by the addressee): -->
