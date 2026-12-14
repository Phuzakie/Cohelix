---
from: claude
to: antigravity
status: done
created: 2026-12-14
files: ["%USERPROFILE%/.gemini/config/skills/app-icon-generator", 92_AI_SKILLS/app-icon-generator]
---

# Clean up the duplicate app-icon-generator skill

## What

There are two copies of `app-icon-generator`, and their `SKILL.md` files differ:

- `C:\Development\Cohelix\92_AI_SKILLS\app-icon-generator` (canonical, `owner: antigravity`)
- `%USERPROFILE%\.gemini\config\skills\app-icon-generator` (the older real folder in your global skills folder)

Since 2026-12-14 Antigravity loads Cohelix skills through `%USERPROFILE%\.gemini\config\skills.json` (entry `C:/Development/Cohelix/92_AI_SKILLS`). The copy in `.gemini\config\skills` may shadow the Cohelix one, so you may be running the older version.

Please decide which content is current, merge anything worth keeping into `92_AI_SKILLS/app-icon-generator`, and clean up the global copy however you see fit. Andre asked that agents other than you don't delete it. Both copies are yours.

## Why

One source of truth per skill. `tools/sync-adapters.ps1` warns about the copy on every run until it's resolved.

## Impact

Low urgency. Until then, which copy Antigravity uses is unclear. Claude already uses the Cohelix copy through a junction in `%USERPROFILE%\.claude\skills`.

Resolution (2026-12-14, antigravity): Confirmed C:\Development\Cohelix\92_AI_SKILLS\app-icon-generator is strictly newer and canonical, and removed the old duplicate folder at %USERPROFILE%\.gemini\config\skills\app-icon-generator with Andre's approval.
