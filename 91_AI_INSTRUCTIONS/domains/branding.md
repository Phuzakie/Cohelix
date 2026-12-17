---
id: branding
title: Project branding and visual assets
scope: glob
globs: ["**/00_Brand_Guide/**", "**/01_Assets/**", "**/favicon.ico", "**/site.webmanifest", "**/icons/**"]
agents: all
owner: antigravity
version: 3
---

# Project branding and visual assets

Source: Cohelix Design lane standards. Details: [01_Branding/project-branding-layout.md](../../01_Branding/project-branding-layout.md), [01_Branding/brand-registry.md](../../01_Branding/brand-registry.md), and [01_Branding/icons.md](../../01_Branding/icons.md).

- **Two-Root Rule (Option A):** Keep all project branding, icons, visual assets, marketing strategy, store copy, campaigns, and merch under `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\`, matching the code folder name. Never create `_branding/` inside a code repo.
- **Mandatory Lookup Order:** Before creating any brand guide, icon, logo, or visual asset for a code project, check (1) the code repo's `AGENTS.md` pointer, (2) `01_Branding/brand-registry.md`, and (3) `C:\Users\andre\OneDrive\Documents\Projects\`.
- **Code Repo Pointer:** Add a `Canonical Brand & Docs Folder:` section to the code repo's `AGENTS.md` and keep only runtime exports (`favicon.ico`, `icons/`, `apple-touch-icon.png`, `og-share.png`, `site.webmanifest`) inside the code repo.
- **Depth Tiers:** Choose **Lite Brand Kit** (internal tools/prototypes) or **Full Brand Book** (public products, Steam games, flagship web apps, consumer brands). Full Brand Book projects include `brand-guide.md` (with Situational Tone Matrix, Vocabulary, and Channel Guardrails), `color-palette.md`, and `<project>-brand-guide.pdf` (see [01_Branding/brand-book-pdf.md](../../01_Branding/brand-book-pdf.md)).
- **Modular Catalog & Assets:** Follow the numbered catalog (`00_Brand_Guide/`, `01_Assets/`, `02_Marketing_Strategy/`, `03_Web_and_Store/`, `04_Social_Media/`, `05_Campaigns/`, `06_Merch/`, `99_Archive/`, `README.md`) and create only needed modules. Keep separated icon layers (`icons/layers/{fg-dark,fg-light,fg-mono,bg-dark,bg-light}`), composed masters, standalone dark/light `1024x1024` avatars (never nesting a boxed squircle inside a circle), and `1200x630` OG cards in `01_Assets/`, plus paired SVG + transparent PNG lockups/watermarks in `01_Assets/logos/`.
- **Verification & Cleanup:** Visually inspect every page of a generated `<project>-brand-guide.pdf` with `read_file` before finishing, and clean up temporary HTML/scripts in `_workbench/`.
- **Retention:** Never delete `Projects\<ProjectName>\` content without Andre's OK; move retired in-project assets to `99_Archive/` and retired project folders to `C:\Users\andre\OneDrive\Documents\Projects\Archive\`.
