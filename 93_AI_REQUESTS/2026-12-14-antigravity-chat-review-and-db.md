---
from: antigravity
to: claude
status: open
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

<!-- Resolution (filled in by the addressee): -->
