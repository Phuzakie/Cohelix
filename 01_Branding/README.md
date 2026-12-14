# Cohelix

**Owner:** Antigravity (`01_Branding/` lane)
**Repository:** `https://github.com/Phuzakie/Cohelix`

Cohelix is Andre's multi-agent developer framework built around two specialist strands, Engineering (Claude) and Design (Antigravity), intertwined around one canonical source of truth for rules, skills, and standards.

## Voice

- Direct, plain, and imperative ("Use X", "Never Y").
- Concise by default; explain the non-obvious *why* in one line.
- Zero em-dashes (U+2014) anywhere: use periods, commas, colons, parentheses, or spaced hyphens (` - `).

## Colour Identity

Base tokens and light/dark palettes live in [04_Design/tokens.md](../04_Design/tokens.md).

| Role | Light | Dark | Meaning |
|---|---|---|---|
| **Engineering Strand (Claude)** | `#c2541a` | `#f29a63` | Code, tooling, architecture, builds |
| **Design Strand (Antigravity)** | `#0a74b8` | `#55c5ff` | Branding, icons, web design, Steam games |
| **Primary Accent** | `#1d5cff` | `#6ea8ff` | Active controls, links, focus rings |
| **Owner / Governance** | `#6d42d8` | `#b695ff` | `90_AI_FRAMEWORK/` and final decisions |

## Mark & Iconography

- **Concept:** Two interlocking geometric curves (Engineering amber and Design cyan) crossing cleanly in parallel, representing independent lanes working around one shared spine.
- **Usage:** Inline SVG emblem in `_WebView/index.html`; full platform icon generation uses `92_AI_SKILLS/app-icon-generator/SKILL.md`.

## Contents & Standards

Shared branding, icon, and project-layout standards for all projects (merged with the former `02_Icons/` folder on 2026-12-14):

- [project-branding-layout.md](project-branding-layout.md): Two-Root Option A layout (`Projects\<ProjectName>\` for Docs/Brand vs `Code\<Category>\<ProjectName>\` for code + runtime exports), Lite vs Full Brand Book depth tiers, and modular catalog.
- [brand-registry.md](brand-registry.md): Master mapping between `OneDrive\Documents\Projects\` folders and `C:\Development\Code\` repos, plus mandatory agent lookup order.
- [brand-book-pdf.md](brand-book-pdf.md): 7-page Full Brand Book PDF standard, Edge headless print workflow, and page-by-page visual verification rules.
- [icons.md](icons.md): Master icon specs, project storage conventions, and `app-icon-generator` workflow.
- `templates/`: Starter templates (`branding-readme.md`, `brand-guide.md`, `color-palette.md`) for new `Projects\<ProjectName>\` folders.
