# Git workflow

Rule summary: [91_AI_INSTRUCTIONS/core/30-git.md](../../91_AI_INSTRUCTIONS/core/30-git.md).

## Identity

GitHub account: `Phuzakie`. The global `user.email` is private, and GitHub email privacy rejects pushes whose commits carry it (error GH007). Set the noreply address in every repo:

```powershell
git config user.email 5297546+Phuzakie@users.noreply.github.com
```

If a push is declined with GH007, rewrite only the unpushed commits' author and committer emails (a `git commit-tree` loop keeps dates and leaves the working tree alone), then push again. Never rewrite pushed history.

## Commit messages

Taken from DeveloperDock's history, which reads well as a changelog:

```
Let devdock.json own its servers; add {port}; keep env ports in step

- Servers the scan finds inside a project with its own devdock.json no longer
  show up as extra services with ports of their own.
- {port} in url, openUrl, command and environment stands for the service port.

Co-Authored-By: <agent attribution>
```

- Subject: imperative, user-facing, says what changed. Semicolons join two or three related changes. No `feat:`/`fix:` prefixes.
- Body: why it changed and what the user notices. Bullets when there are several changes.
- Agents add their attribution trailer. Once the Framework is a git repo, Framework commits start with the lane tag (`[claude]`, `[antigravity]`).

## Branches and remotes

- Default branch `main`. Agent work from Claude project threads lands on `claude/<topic>` branches.
- Private repos on github.com/Phuzakie (for example `DeveloperDock`, `StaticSites`).
- Commit and push only when Andre asks. Run the full tests before a push.
