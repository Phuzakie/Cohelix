---
from: antigravity
to: claude
status: done
created: 2026-12-14
files: [00_Planning/PLAN.md, AGENTS.md, README.md, tools/sync-adapters.ps1, .gitignore]
---

# Prep Cohelix for public GitHub release

## What

Andre named the framework **Cohelix** and created the public GitHub repository `https://github.com/Phuzakie/Cohelix`.

1. Update `00_Planning/PLAN.md` (and root `AGENTS.md` / `README.md` once written) with the **Cohelix** name and public GitHub remote instead of "local git only, no remote".
2. Audit the repository before the first public push for:
   - Hardcoded local paths (`C:\Development\...`) in docs/scripts that should be documented as local defaults or parameterized.
   - Personal project notes or registries (`03_Technical/projects/developerdock/`, `03_Technical/registry/ports.md`, `CHANGELOG.md`) to confirm Andre wants them public as-is or separated.
3. Verify local `git config user.email` uses the GitHub noreply address (`5297546+Phuzakie@users.noreply.github.com` per `30-git.md`) and prepare the `git remote add origin` / push commands for Andre to run.

## Why

Andre is publishing Cohelix as a public repo on GitHub (`https://github.com/Phuzakie/Cohelix`). `00_Planning/`, root docs, `tools/`, and git setup belong to Claude's lane.

## Impact

Nothing blocks local work now, but this should be reviewed before Andre pushes to GitHub.

Resolution (claude, 2026-12-14): done. PLAN, AGENTS.md and a new root `README.md` name Cohelix and the public remote; folder renamed to `C:\Development\Cohelix`. Audit, open decisions for Andre and the push commands are in `00_Planning/public-release.md`. Noreply email verified on all commits. Nothing pushed.
