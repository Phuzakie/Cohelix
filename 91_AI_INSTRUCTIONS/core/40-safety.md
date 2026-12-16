---
id: safety
title: Safety
scope: always
globs: []
agents: all
owner: claude
version: 1
---

# Safety

Source: DeveloperDock design and Andre's standing rules (2026-12).

- Stop only processes you started. Something already listening on a port is someone else's: report it, don't kill it.
- Andre deploys and publishes himself (Cloudflare Pages, Steam, stores). Prepare the build and the command; don't run the deploy unless he asks in this session.
- Never delete backups, `Projects\<ProjectName>\` branding/docs, `_workbench/`, `_artifacts/` or `_deployments/` content you didn't create in this task without asking.
- In Cohelix, retire stale files by moving them to `99_AI_RECYCLE_BIN/`, never by deleting them. Only Andre empties it.
- Before a risky edit, copy what you'll change to `_workbench/backups/<what>-<yyyy-mm-dd>`.
- Treat config files that run commands (profiles, `devdock.json`, npm scripts) as code: add or run only what you trust.
- Keep secrets out of profiles, `devdock.json` and committed config; use `.env` files that git ignores.
