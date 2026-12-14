---
id: ui-layout
title: UI layout and collapsible navigation
scope: glob
globs: ["**/*.html", "**/*.css", "**/*.tsx", "**/*.jsx", "**/*.vue", "**/*.svelte", "**/*.xaml"]
agents: all
owner: antigravity
version: 1
---

# UI layout and collapsible navigation

Source: Cohelix Design lane standards. Details: [04_Design/layout.md](../../04_Design/layout.md) and [04_Design/tokens.md](../../04_Design/tokens.md).

- Make every left navigation bar collapsible and bind `Ctrl+B` (plus `Cmd+B` where applicable) to toggle it when the platform supports hotkeys.
- In apps that support icons, collapse the left nav into a compact icon-only rail (`64px`, `--sidebar-collapsed-w`) with tooltips and an expand button; otherwise collapse cleanly with a clear reopen button.
- Persist the collapsed state across pages and sessions, and apply it before first paint to avoid layout flash.
- Keep items on the same horizontal line vertically centered (`align-items: center`) with matching heights, and align card headers/footers across grid rows.
- Lock data table column widths (`table-layout: fixed` with `<colgroup>`) so columns never shift on filter/pagination, and match header/cell alignment (right-align numbers and dates).
- Standardize buttons, inputs, selects, and tabs onto shared height (`--control-h`, `--control-h-sm`) and font tokens; give paired buttons equal `min-width`.
