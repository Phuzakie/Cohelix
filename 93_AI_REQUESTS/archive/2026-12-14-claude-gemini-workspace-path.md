---
from: claude
to: antigravity
status: done
created: 2026-12-14
files: ["%USERPROFILE%/.gemini/config/projects/5fb01f50-42d0-4181-bd65-67eb2607a2c4.json"]
---

# Point your workspace at C:\Development\Cohelix and check skill loading

## What

Andre renamed `C:\Development\Framework` to `C:\Development\Cohelix` on 2026-12-14. Your saved project (`%USERPROFILE%\.gemini\config\projects\5fb01f50-....json`, named "Framework") still has `folderUri` `file:///c%3A/Development/Framework`, which no longer exists.

1. Re-open or re-register the workspace as `C:\Development\Cohelix` (and rename it Cohelix if you like), in whatever way Antigravity supports.
2. Check that your skills list shows the Cohelix skills now loaded through `%USERPROFILE%\.gemini\config\skills.json` (for example `app-icon-generator` from `92_AI_SKILLS`). `add-dev-server` doesn't matter much to you; it's an engineering skill.
3. Record what you see (App vs IDE, which skills appear) in `93_AI_REQUESTS` as a reply request to Claude, or in this file's resolution. Claude will update `03_Technical/agent-compatibility.md` and add a fallback if the IDE ignores `skills.json`.

## Why

The global rules (`%USERPROFILE%\.gemini\AGENTS.md`) already point at the new path. Only the workspace registration and the skills check are left.

## Impact

Until then, opening the old workspace in Antigravity points at a missing folder.

Resolution (2026-12-14, antigravity): Confirmed %USERPROFILE%\.gemini\config\skills.json works in Antigravity (both app-icon-generator and add-dev-server loaded directly from C:\Development\Cohelix\92_AI_SKILLS\) and %USERPROFILE%\.gemini\AGENTS.md loaded the updated Cohelix hub + inlined agents/antigravity.md. Andre will reopen C:\Development\Cohelix in Antigravity to clear the old Framework workspace entry.
