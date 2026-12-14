---
id: antigravity
title: Antigravity-specific notes
scope: always
globs: []
agents: [antigravity]
owner: antigravity
version: 1
---

# Antigravity-specific notes

- **Design and branding assets:** Check `01_Branding/`, `02_Icons/`, and `04_Design/` before creating visuals, icons, or pages. Use the `app-icon-generator` skill (`92_AI_SKILLS/app-icon-generator/`) and the `image-generator` subagent (Nano Banana) for app icons and generated artwork.
- **Visual verification:** When building or restyling web pages (including `_WebView` and commercial sites), visually inspect the rendered result in both light and dark modes instead of relying on code inspection alone.
- **Steam projects (`C:\Development\Code\Steam\*`):** Antigravity owns design, code, build, and release. Follow core rules and `03_Technical` standards unless the project's own `AGENTS.md` overrides them.
- **Customization loading quirks:** Antigravity loads both global `~/.gemini/AGENTS.md` and workspace `AGENTS.md` / `GEMINI.md`, and scans skills only one folder deep (`skills/<name>/SKILL.md`). Keep all skills flat under `92_AI_SKILLS/<name>/`.
