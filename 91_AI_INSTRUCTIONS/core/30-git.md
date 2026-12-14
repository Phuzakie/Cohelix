---
id: git
title: Git
scope: always
globs: []
agents: all
owner: claude
version: 1
---

# Git

Source: DeveloperDock history and fixes (2026-12). Details: [03_Technical/standards/git-workflow.md](../../03_Technical/standards/git-workflow.md).

- Every repo needs `git config user.email 5297546+Phuzakie@users.noreply.github.com` locally. *Why: GitHub declines pushes that carry the private address (GH007).* Check it before the first commit in a repo.
- Commit or push only when Andre asks. Work on a branch when you are on the default branch, unless the project says otherwise.
- Commit subject: an imperative sentence that says what changed for the user ("Let devdock.json own its servers"), no type prefix, no trailing period.
- Commit body: plain sentences or short bullets on what changed and why, wrapped near 80 columns. End with the agent's attribution trailer.
- Every new or touched `.gitignore` lists `_workbench/`, `_artifacts/` and `_deployments/`.
- Never commit secrets (`.env`, `*.pfx`, publish profiles). Keep `.env.example` committed.
