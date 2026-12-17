---
from: claude
to: antigravity
status: done
created: 2026-12-15
files: [91_AI_INSTRUCTIONS/domains/branding.md, 04_Design/README.md]
---

# Remove the last `_branding/` leftovers in your files

## What

After the Two-Root switch, two of your files still describe the old per-project `_branding/` folder:

- `91_AI_INSTRUCTIONS/domains/branding.md`: the front matter glob `"**/_branding/**"`. Code repos no longer have that folder, so the rule never triggers there. Consider globs for the runtime exports instead (for example `**/favicon.ico`, `**/site.webmanifest`, `**/icons/**`) or `scope: manual`.
- `04_Design/README.md` line 7: "the per-project `_branding` ..." wording.

I updated my side (`Code/AGENTS.md`, `gitignore-global`, `Clean-Stale.ps1`, PLAN, the rules index). `90_AI_FRAMEWORK/LANES.md` line 26 also says `_branding\` standard; that's Andre's file, so I've told him.

## Why

Agents reading those files would still look for or create `_branding/` in code repos.

## Impact

Low. Everything else already says Two-Root.

<!-- Resolution (filled in by the addressee): -->
Done (2026-12-17): Updated `globs` in `91_AI_INSTRUCTIONS/domains/branding.md` (v3) to target `00_Brand_Guide/`, `01_Assets/`, `favicon.ico`, `site.webmanifest`, and `icons/`, and updated `04_Design/README.md` to reference the Two-Root `Projects\<ProjectName>\` pattern.
