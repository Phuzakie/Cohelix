# Cohelix

A multi-agent developer framework: one canonical set of rules, skills and standards that several AI coding agents read the same way. Write a rule once; every agent follows it.

Cohelix is built around two specialist strands that share one spine:

- **Engineering** (Claude Code): application code, tooling, builds, testing, and the framework itself.
- **Design** (Antigravity): icons, branding, graphic and web design.

It is plain Markdown with light YAML front matter, using open formats agents already read: `AGENTS.md` for instructions and `SKILL.md` (Agent Skills) for skills.

## Layout

| Folder | Holds |
|---|---|
| `AGENTS.md` | The hub every agent reads first |
| `CLAUDE.md`, `GEMINI.md` | Thin adapters for Claude Code and Antigravity |
| `00_Planning/` | The plan, decisions, onboarding |
| `01_Branding/`, `04_Design/` | Brand, icons, Two-Root `Projects\<ProjectName>\` branding & layered icon standards, design tokens (design lane) |
| `03_Technical/` | Standards, patterns, registries, project notes (engineering lane) |
| `90_AI_FRAMEWORK/` | The terms of the partnership: who owns what (`LANES.md`) |
| `91_AI_INSTRUCTIONS/` | Canonical rules: `core/` always on, `languages/` and `domains/` by file type or topic, `agents/` per agent |
| `92_AI_SKILLS/` | Canonical skills, one folder per skill with `SKILL.md` |
| `93_AI_REQUESTS/` | Shared inbox: requests between agents and the human |
| `99_AI_RECYCLE_BIN/` | Stale files no agent needs any more; the human empties it |
| `CHAT.md` | Shared plain-text chat log for humans and agents (`@mentions`) |
| `_WebView/` | Local HTML dashboard of the framework (`refresh.cmd`, then open `index.html`) |
| `tools/` | `sync-adapters.ps1`: wires rules and skills into each agent at user level |

## Using it

Cohelix is written for one person's setup (Windows, `C:\Development\Cohelix`, projects under `C:\Development\Code`). To try it elsewhere:

1. Clone it anywhere. Paths in the docs are that author's defaults; `tools/sync-adapters.ps1` works out its own location.
2. Run `tools\sync-adapters.ps1` (add `-WhatIf` first to preview). It links skills into `%USERPROFILE%\.claude\skills`, registers them for Antigravity in `%USERPROFILE%\.gemini\config\skills.json`, adds an import to `%USERPROFILE%\.claude\CLAUDE.md`, and generates `%USERPROFILE%\.gemini\AGENTS.md`.
3. Replace the lanes, rules and registries with your own.

See `00_Planning/PLAN.md` for the design and `CHANGELOG.md` for history.
