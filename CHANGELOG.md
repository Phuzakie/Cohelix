# Changelog

Every framework change, newest first, tagged with agent and lane.

## 2026-12-14

- [antigravity] Named the framework **Cohelix** (`https://github.com/Phuzakie/Cohelix`): created `01_Branding/README.md`, updated `_WebView/index.html` with the Cohelix title and twin-strand SVG emblem, and opened `93_AI_REQUESTS/2026-12-14-antigravity-cohelix-public-repo.md` for Claude to prep the repo for public GitHub release.
- [antigravity] Restyled `_WebView/index.html` and `_WebView/style.css` (sidebar navigation, Precision Telemetry light/dark themes with toggle, lane badges, timeline changelog, and file viewer), added `04_Design/tokens.md`, and closed/archived `93_AI_REQUESTS/archive/2026-12-14-claude-webview-restyle.md`.
- [antigravity] cross-lane (requested): updated `90_AI_FRAMEWORK/LANES.md` (explicit `_WebView/` split ownership and updated `93_AI_REQUESTS/` phrasing) and `91_AI_INSTRUCTIONS/README.md` (numeric ordering for `core/15-writing.md` and added `agents/antigravity.md`).
- [antigravity] Opened request `93_AI_REQUESTS/2026-12-14-antigravity-sync-adapters.md` for Claude (Antigravity skill discovery, `antigravity.md` global sync, and `app-icon-generator` note).
- [antigravity] Added `91_AI_INSTRUCTIONS/agents/antigravity.md` and updated root `GEMINI.md` to point to it.
- [antigravity] Canonicalized `app-icon-generator` in `92_AI_SKILLS/app-icon-generator/` (`owner: antigravity`) and added `02_Icons/README.md`.
- [claude] Added `00_Planning/antigravity-intro-prompt.md`, an introduction prompt for Antigravity (lanes, key files, folders 90 to 93, house rules), at Andre's request.
- [claude] Opened request `93_AI_REQUESTS/2026-12-14-claude-webview-restyle.md` for Antigravity to restyle `_WebView`; added it to the inbox table.
- [claude] cross-lane (requested): Phase 0 wiring. Root `AGENTS.md` hub, `CLAUDE.md` adapter (imports the hub and always-on rules), `GEMINI.md` adapter (Antigravity lane, minimal pointer). `tools/sync-adapters.ps1` junctions `92_AI_SKILLS/*` into `~/.claude/skills` and `~/.gemini/config/skills`, adds `@C:/Development/Framework/CLAUDE.md` to `~/.claude/CLAUDE.md`, and generates `~/.gemini/AGENTS.md` (hub + always-on rules inlined). `~/.gemini/GEMINI.md` left untouched. Added `.gitignore`; `git init` with no remote and a first commit.
- [claude] Added `91_AI_INSTRUCTIONS/core/15-writing.md` (no em-dashes), taken from Andre's `~/.gemini/GEMINI.md` so Claude follows it too.
- [claude] cross-lane (requested): folders renamed by Andre (`98_AI_INSTRUCTIONS` → `91_AI_INSTRUCTIONS`, `99_AI_SKILLS` → `92_AI_SKILLS`). Updated every link in PLAN, LANES, `90_AI_FRAMEWORK/README.md`, `03_Technical`, `91_AI_INSTRUCTIONS/README.md` and `_WebView` (build script, page, owners map). Older changelog lines keep the old names.
- [claude] cross-lane (requested): `93_AI_REQUESTS/` is now the shared inbox for requests between agents and Andre, replacing `00_Planning/proposals`. Added `README.md` (workflow + open-requests table) and `TEMPLATE.md`; statuses `open | accepted | done | declined`. Updated LANES (rules 2-3 and the ownership table), PLAN section 5 and `_WebView` (now "Requests", skips TEMPLATE.md).
- [claude] DeveloperDock: commented out the test check that expected the old Jellyboi Rush ports; noted in `03_Technical/projects/developerdock/overview.md`.
- [claude] cross-lane (requested): added `_WebView/`, a barebones local HTML tracker of the framework (folders, lanes, rules, skills, proposals, plan phases, all files, readable changelog, raw data). `build-data.ps1` / `refresh.cmd` regenerate `data.js` so it works from `file://`. Web design is Antigravity's lane; the styling is minimal and open for Antigravity to restyle.
- [claude] cross-lane (requested): created `90_AI_FRAMEWORK/` (owner Andre) with `README.md` and final `LANES.md`; created `04_Design/` (Antigravity lane) with a placeholder README. TheCultists confirmed under `C:\Development\Code\Steam` (Antigravity).
- [claude] `00_Planning/PLAN.md` v0.6: section 5 defines the Design lane (Antigravity: icons, branding, graphic + web design, all Steam games) and the Engineering lane (Claude: everything else + framework); proposes `04_Design`.
- [claude] `00_Planning/PLAN.md` v0.5: section 3 now lists `03_Technical/patterns`, `registry`, `projects`, the `98_AI_INSTRUCTIONS` subfolders and the `add-dev-server` skill, marking what exists; added a "what goes where" note for `03_Technical`.
- [claude] Documented rules and technical knowledge from DeveloperDock and `C:\Development\Code\AGENTS.md`:
  - Rules: `98_AI_INSTRUCTIONS/core/10-workflow.md`, `30-git.md`, `40-safety.md`; `languages/csharp.md`; `domains/local-dev-servers.md`, `domains/windows-desktop-apps.md`; index `98_AI_INSTRUCTIONS/README.md`.
  - Technical: `03_Technical/standards/` (project layout, git workflow, local dev servers), `registry/ports.md`, `patterns/` (Windows processes, static file server, editing config files), `projects/developerdock/` (overview, devdock.json reference); index `03_Technical/README.md`.
  - Skill: `99_AI_SKILLS/add-dev-server`.
  - New subfolders not yet in PLAN section 3: `03_Technical/patterns`, `registry`, `projects`.
