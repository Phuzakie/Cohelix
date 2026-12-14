# Design Tokens

**Owner:** Antigravity (`04_Design/` lane)
**Aesthetic:** Precision Telemetry / Technical Atelier - clean architectural geometry, crisp 1px hairlines, subtle surface elevation, tabular numerals for metrics/dates/sizes, and offline-first native system typography.

## Typography

| Token | Value | Usage |
|---|---|---|
| `--font-sans` | `"Segoe UI Variable", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif` | UI, prose, headings |
| `--font-mono` | `"Cascadia Code", "Cascadia Mono", Consolas, ui-monospace, SFMono-Regular, monospace` | Paths, code, IDs, timestamps, byte sizes |

## Light Mode Palette

| Token | Value | Role |
|---|---|---|
| `--bg` | `#f5f7fb` | Page canvas |
| `--surface` | `#ffffff` | Primary cards, tables, sidebar |
| `--surface-2` | `#eef2f7` | Table headers, code chips, secondary controls |
| `--surface-hover` | `#f0f4fa` | Row and link hover |
| `--fg` | `#141821` | Body text |
| `--fg-strong` | `#0b0e14` | Headings, stat figures, emphasis |
| `--muted` | `#5b6475` | Secondary labels, kickers, metadata |
| `--line` | `#dde3ee` | 1px hairlines and dividers |
| `--line-strong` | `#c8d1e2` | Stronger borders, interactive edges |
| `--accent` | `#1d5cff` | Links, active nav, primary focus |
| `--accent-soft` | `rgba(29, 92, 255, 0.10)` | Accent callout and active pill fill |

## Dark Mode Palette

| Token | Value | Role |
|---|---|---|
| `--bg` | `#0b0e14` | Page canvas |
| `--surface` | `#121722` | Primary cards, tables, sidebar |
| `--surface-2` | `#181f2e` | Table headers, code chips, secondary controls |
| `--surface-hover` | `#1d2638` | Row and link hover |
| `--fg` | `#e4e9f2` | Body text |
| `--fg-strong` | `#f6f8fc` | Headings, stat figures, emphasis |
| `--muted` | `#8f9bb0` | Secondary labels, kickers, metadata |
| `--line` | `#232c3d` | 1px hairlines and dividers |
| `--line-strong` | `#323f57` | Stronger borders, interactive edges |
| `--accent` | `#6ea8ff` | Links, active nav, primary focus |
| `--accent-soft` | `rgba(110, 168, 255, 0.14)` | Accent callout and active pill fill |

## Lane & Semantic Badge Tokens

| Class / Role | Light (fg / border / bg) | Dark (fg / border / bg) |
|---|---|---|
| `.claude` (Engineering) | `#c2541a` / `rgba(194, 84, 26, 0.35)` / `rgba(194, 84, 26, 0.10)` | `#f29a63` / `rgba(242, 154, 99, 0.38)` / `rgba(242, 154, 99, 0.12)` |
| `.antigravity` (Design) | `#0a74b8` / `rgba(10, 116, 184, 0.35)` / `rgba(10, 116, 184, 0.10)` | `#55c5ff` / `rgba(85, 197, 255, 0.38)` / `rgba(85, 197, 255, 0.12)` |
| `.andre` (Owner) | `#6d42d8` / `rgba(109, 66, 216, 0.35)` / `rgba(109, 66, 216, 0.10)` | `#b695ff` / `rgba(182, 149, 255, 0.38)` / `rgba(182, 149, 255, 0.12)` |
| `.cross` (Cross-lane) | `#c92a4a` / `rgba(201, 42, 74, 0.35)` / `rgba(201, 42, 74, 0.10)` | `#f47a92` / `rgba(244, 122, 146, 0.38)` / `rgba(244, 122, 146, 0.12)` |
| `.shared` (Shared inbox) | `#117a5c` / `rgba(17, 122, 92, 0.35)` / `rgba(17, 122, 92, 0.10)` | `#4fd1a5` / `rgba(79, 209, 165, 0.38)` / `rgba(79, 209, 165, 0.12)` |
| Neutral (`.per`, default) | `--muted` / `--line-strong` / `--surface-2` | `--muted` / `--line-strong` / `--surface-2` |

## Radii & Layout

| Token | Value |
|---|---|
| `--radius-sm` | `6px` |
| `--radius-md` | `10px` |
| `--radius-lg` | `14px` |
| `--sidebar-w` | `248px` |
| `--sidebar-collapsed-w` | `64px` |
| `--control-h` | `34px` |
| `--control-h-sm` | `28px` |
| `--badge-h` | `24px` |
