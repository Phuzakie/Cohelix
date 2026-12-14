# Project Branding Layout Standard

**Owner:** Antigravity (`01_Branding/` lane)

Every project's branding, docs, marketing, icons, and creative assets live in `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\`, where `<ProjectName>` matches the code folder name in `C:\Development\Code\<Category>\<ProjectName>\`.

## The Two-Root Rule (Option A)

| Root | What lives there |
|---|---|
| `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\` | Canonical brand guides, PDFs, master `1024x1024+` icons, SVG+PNG logos, social avatars, OG sources, photography, `PROJECT.md`, `DESIGN.md`, marketing strategy, store copy, campaigns, merch |
| `C:\Development\Code\<Category>\<ProjectName>\` | Source code, runtime exports only (`favicon.ico`, `icons/`, `apple-touch-icon.png`, `og-share.png`, `site.webmanifest`), a `Canonical Brand & Docs Folder:` pointer in `AGENTS.md`, and git-ignored `_workbench/`, `_artifacts/`, `_deployments/` |
| `C:\Users\andre\OneDrive\Documents\Projects\Archive\` | Retired or superseded project folders (e.g. `Archive\RTGT`) |

- **Why Two Roots:** A brand can span multiple repos (such as an app and a companion utility), OneDrive keeps large binaries and shareable PDFs synced outside Git history, and code repos stay lean with only runtime assets.
- **No `_branding/` in code repos:** Do not create `_branding/` inside `C:\Development\Code\` projects.

## Mandatory Agent Lookup Order

Before creating any brand guide, icon, logo, or visual asset for a code project:
1. Read the code repo's `AGENTS.md` for a `Canonical Brand & Docs Folder:` pointer.
2. Check [brand-registry.md](brand-registry.md).
3. Scan `C:\Users\andre\OneDrive\Documents\Projects\` directly so existing artwork or guides are never missed.

## Modular numbered catalog

Create only the folders a project actually needs. Never create empty placeholder folders.

```text
C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\
├── README.md                  # Brand snapshot: positioning, audience, depth tier, active folders, links
├── PROJECT.md                 # Product pitch, model, roles (when applicable)
├── DESIGN.md                  # Design system strategy (when applicable)
├── 00_Brand_Guide/            # Positioning, voice and tone, colours, typography, logo rules, PDF
│   ├── brand-guide.md         # Canonical Markdown brand guide
│   ├── color-palette.md       # Full swatch spec sheet (HEX, RGB, OKLCH, WCAG, CSS variables)
│   └── <project>-brand-guide.pdf  # Designed 7-page Full Brand Book PDF (Full Brand Book tier)
├── 01_Assets/                 # Visual and brand assets
│   ├── icons/                 # Separated layers/ (fg-dark, fg-light, fg-mono, bg-dark, bg-light), composed master, avatars
│   ├── logos/                 # Paired SVG + transparent PNG lockups (dark, light, mono, watermarks)
│   ├── screenshots/           # Curated product/game screenshots
│   ├── illustrations/         # Custom artwork, hero visuals, key art, 1200x630 OG cards
│   └── fonts/                 # Licensed font files and OFL/licence texts
├── 02_Marketing_Strategy/     # Personas, value propositions, positioning, launch plan, pricing
├── 03_Web_and_Store/          # Landing page copy, Steam capsules/descriptions, App/Play Store copy, SEO
├── 04_Social_Media/           # Channel bios, profile/banner kits, post templates, content calendars
├── 05_Campaigns/              # Dated campaigns (YYYY-MM-<name>/), ad creatives, press kits, emails
├── 06_Merch/                  # Apparel designs, stickers, packaging, print-ready artwork
└── 99_Archive/                # Retired in-project brand directions, superseded logos, past campaign drafts
```

## Depth tiers: Lite Brand Kit vs Full Brand Book

Choose the documentation depth that matches the project's stage:

| Tier | When to use | `00_Brand_Guide/` & `01_Assets/` deliverables |
|---|---|---|
| **Lite Brand Kit** | Internal tools, utilities, early prototypes | Concise `brand-guide.md`, master icon, core SVG/PNG lockups |
| **Full Brand Book** | Public products, Steam games, flagship web apps, consumer brands | Full `brand-guide.md` (with Situational Tone Matrix, Vocabulary & Channel Guardrails), standalone `color-palette.md`, 7-page `<project>-brand-guide.pdf` (see [brand-book-pdf.md](brand-book-pdf.md)), paired SVG + true-alpha PNG logos/watermarks, crop-safe 1024x1024 dark/light avatars, and 1200x630 OG cards |

## Project-type presets

Start with the smallest preset that fits the project, and add modules later if scope grows:

| Project type | Recommended `Projects\<ProjectName>\` modules |
|---|---|
| **Utility / Internal App / Tool** (e.g., DeveloperDock) | `README.md`, `00_Brand_Guide/`, `01_Assets/` |
| **Web App / SaaS / Commercial Website** (e.g., TheGoodTimes) | `README.md`, `00_Brand_Guide/`, `01_Assets/`, `02_Marketing_Strategy/`, `03_Web_and_Store/` (add `04_Social_Media/`, `05_Campaigns/` for public launches) |
| **Steam Game** (e.g., TheCultists) | `README.md`, `00_Brand_Guide/`, `01_Assets/`, `02_Marketing_Strategy/`, `03_Web_and_Store/` (Steam capsules, library art, store copy), `04_Social_Media/`, `05_Campaigns/` (press kit, launch beats) |
| **Lifestyle / Cause / Consumer Brand** (e.g., PhuckCancer) | Full catalog including `06_Merch/` |

## Naming and retention hygiene

- **Folder and file naming:** Top-level folders inside `Projects\<ProjectName>\` use `NN_Title_Case` (such as `00_Brand_Guide/`, `01_Assets/`) for quick scanning in Explorer. Nested folders and files inside them use lowercase `kebab-case` (except dated campaigns `YYYY-MM-<name>/` and root docs `README.md`, `PROJECT.md`, `DESIGN.md`).
- **Master icons vs runtime exports:** Keep canonical `1024x1024+` master icons in `Projects\<ProjectName>\01_Assets\icons\`. Export runtime platform files (`client/public/favicon.ico`, `build/icon.ico`, Steam shortcut icons, etc.) to the code repo's runtime paths using `92_AI_SKILLS/app-icon-generator/SKILL.md`.
- **Retention:** Never delete `Projects\<ProjectName>\` content without Andre's OK. Move retired in-project assets to `99_Archive/` and retired project folders to `C:\Users\andre\OneDrive\Documents\Projects\Archive\`.

## Starter templates

- `01_Branding/templates/branding-readme.md` for `Projects\<ProjectName>\README.md`
- `01_Branding/templates/brand-guide.md` for `Projects\<ProjectName>\00_Brand_Guide\brand-guide.md`
- `01_Branding/templates/color-palette.md` for `Projects\<ProjectName>\00_Brand_Guide\color-palette.md`
- [brand-book-pdf.md](brand-book-pdf.md) for generating `Projects\<ProjectName>\00_Brand_Guide\<project>-brand-guide.pdf`
