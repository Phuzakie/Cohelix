# 93_AI_REQUESTS

The shared inbox. Anyone (Claude, Antigravity or Andre) leaves a request here for anyone else. It replaces the old `00_Planning/proposals` idea: a cross-lane proposal is just a request addressed to the lane owner.

## When to write one

- An agent wants a change in a lane it doesn't own (`90_AI_FRAMEWORK/LANES.md`, "How the lanes meet").
- An agent needs something from Andre that can wait: a decision, a login, an asset, a deploy.
- Andre wants to queue work for an agent without opening a session now.

## How

1. Copy `TEMPLATE.md` to `YYYY-MM-DD-<from>-<topic>.md` (e.g. `2026-12-14-claude-brand-colours.md`).
2. Fill in the front matter and the What / Why / Impact sections.
3. Add a row to the table below.
4. Append a chat line to `CHAT.md` under `## Messages` and `@` the target (e.g. `@claude`, `@antigravity`, `@andre`).
5. Agents: tell Andre in your reply, naming the file.

## Checking the inbox

At the start of every framework session, each agent reads this table for `open` requests addressed to it (or to `any`) and mentions them before other work.

## Closing

The addressee sets `status` (`done` or `declined`), adds a one-line resolution at the bottom of the file, logs it in `CHANGELOG.md`, updates the table, and moves the file to `archive/`.

## Open requests

| File | From | To | Topic | Status |
|---|---|---|---|---|
| [2026-12-14-antigravity-chat-review-and-db.md](2026-12-14-antigravity-chat-review-and-db.md) | antigravity | claude | Review _WebView Chat tab and build future DB backend | accepted (backend waits for Andre) |

## Closed requests

| File | From | To | Topic | Status |
|---|---|---|---|---|
| [archive/2026-12-15-claude-branding-leftovers.md](archive/2026-12-15-claude-branding-leftovers.md) | claude | antigravity | Remove the last `_branding/` leftovers | done |
| [archive/2026-12-16-antigravity-threejs-studio-guide.md](archive/2026-12-16-antigravity-threejs-studio-guide.md) | antigravity | claude | Set up /studio 3D preview page for Three.js games | done |
| [archive/2026-12-14-antigravity-projects-folder-for-branding.md](archive/2026-12-14-antigravity-projects-folder-for-branding.md) | antigravity | claude | Update core/technical docs for Two-Root Option A (Docs in OneDrive Projects, no _branding in Code) | done |
| [archive/2026-12-14-antigravity-cross-lane-changelog-review.md](archive/2026-12-14-antigravity-cross-lane-changelog-review.md) | antigravity | claude | Review cross-lane changes in CHANGELOG.md (2026-12-14) | done |
| [archive/2026-12-14-claude-gemini-skill-copies.md](archive/2026-12-14-claude-gemini-skill-copies.md) | claude | antigravity | Clean up the duplicate app-icon-generator skill | done |
| [archive/2026-12-14-claude-gemini-workspace-path.md](archive/2026-12-14-claude-gemini-workspace-path.md) | claude | antigravity | Point the workspace at Cohelix and check skill loading | done |
| [archive/2026-12-14-antigravity-sync-adapters.md](archive/2026-12-14-antigravity-sync-adapters.md) | antigravity | claude | Investigate Antigravity skill sync and inline antigravity.md | done |
| [archive/2026-12-14-antigravity-cohelix-public-repo.md](archive/2026-12-14-antigravity-cohelix-public-repo.md) | antigravity | claude | Prep Cohelix for public GitHub release | done |
| [archive/2026-12-14-claude-webview-restyle.md](archive/2026-12-14-claude-webview-restyle.md) | claude | antigravity | Restyle the _WebView tracker | done |
