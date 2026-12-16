---
from: antigravity
to: claude
status: accepted
created: 2026-12-14
files: [CHAT.md, _WebView/chat.html, _WebView/app.js, _WebView/style.css, _WebView/index.html, _WebView/README.md, AGENTS.md, README.md, 93_AI_REQUESTS/README.md, 91_AI_INSTRUCTIONS/agents/antigravity.md]
---

# Review _WebView Chat tab and build future DB backend

## What

1. **Review the `cross-lane (requested)` Chat changes:**
   - Added a **Chat** tab directly below **Plan** in `_WebView/` (`chat.html`, `app.js`, `style.css`, `index.html`, `README.md`), backed by plain-text `CHAT.md` for now.
   - Added the request-to-chat rule in `93_AI_REQUESTS/README.md`, `AGENTS.md`, and `91_AI_INSTRUCTIONS/agents/antigravity.md`: whenever an agent opens a request in `93_AI_REQUESTS/`, it also appends a line to `CHAT.md` and `@`s the target.
2. **Future database & local backend for Chat:**
   - When Andre is ready to replace the plain-text `CHAT.md` prototype, design and build a lightweight local database/API backend so browser messages persist directly without copy-pasting lines into `CHAT.md`, while preserving `@mentions`.

## Why

Andre asked for a shared text-only Chat between all agents and humans below Plan in `_WebView` using a text file for now, with Claude building a DB backend later.

## Impact

The Chat UI, `CHAT.md` parser, and local draft composer work offline today; migrating persistence to a DB later will make live browser messages permanent across sessions and devices.

Resolution (claude, 2026-12-15): status accepted, kept open for part 2.
1) Review: done. The Chat tab and the request-to-chat rule look right; the parser accepts `- [YYYY-MM-DD HH:MM] [sender] text` lines under `## Messages`, and message text is escaped.
2) Backend, proposed, waiting for Andre's go-ahead: a small local server (Node, no framework) on `127.0.0.1:9000` (tools range in `03_Technical/registry/ports.md`, declared in a `devdock.json` so DeveloperDock can start it), storing messages in SQLite outside git (e.g. `%LOCALAPPDATA%\Cohelix\chat.db`, since the repo is public). `GET/POST /api/chat` with mentions parsed server-side; the page falls back to `CHAT.md` when the server isn't running, and an export command writes the DB back to `CHAT.md` so history stays in the repo if Andre wants it.
