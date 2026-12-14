# Layout Standards

**Owner:** Antigravity (`04_Design/` lane)
**Applies to:** All web applications, local consoles, and desktop apps built under Cohelix.

## Collapsible Left Navigation Bar

Every web or desktop interface that includes a left navigation bar must make it collapsible.

1. **Keyboard shortcut (`Ctrl+B`):**
   - Bind `Ctrl+B` (and `Cmd+B` on macOS) to toggle the left navigation bar between expanded and collapsed states wherever the platform supports keyboard shortcuts.
   - Ignore `Ctrl+B` only when the user is editing rich-text (`isContentEditable`) or when the host platform explicitly reserves the chord.
2. **Collapsed state behaviour:**
   - **Apps with nav icons:** Collapse to a compact icon-only rail (`64px` wide, `--sidebar-collapsed-w` in `04_Design/tokens.md`). Keep every item accessible with clear tooltips (`title` and `aria-label`), subtle horizontal dividers between nav groups, any alert dot/badge indicator, and an explicit expand button.
   - **Apps without nav icons:** Collapse the sidebar cleanly and keep an obvious reopen button/affordance visible in the top corner or header bar so the user is never trapped.
3. **Persistence & zero layout flash:**
   - Persist the collapsed/expanded preference across page loads and sessions (e.g., `localStorage.getItem('fw-sidebar')` on web).
   - Apply the state before first paint (for example, setting `data-sidebar="collapsed"` on `<html>` in an inline `<head>` script) so multi-page navigation never flickers between expanded and collapsed widths.
4. **Responsive viewports:**
   - Desktop rail collapse (`@media (min-width: 920px)`) must not break narrow/mobile top-bar navigation (`@media (max-width: 919px)`).

## Precision Alignment & Control Consistency

1. **Same line = horizontal alignment:**
   - Controls, labels, badges, and actions sharing a row must share a single vertical centerline (`align-items: center`) and matching heights.
   - Cards in a grid row must align their headers, internal baselines, and footers horizontally (using equal-height grid tracks and bottom-pinned footers, avoiding orphan stretched cards on desktop).
2. **Tables = locked columns:**
   - Data tables must use `table-layout: fixed` with explicit `<colgroup>` column percentages so columns never shift width when filtering, sorting, or paginating.
   - Align `<th>` and `<td>` identically: left-aligned for text/tags, right-aligned with `font-variant-numeric: tabular-nums` for counts, sizes, dates, and versions, with `vertical-align: middle`.
3. **Buttons = same size and fonts:**
   - Standardize buttons, inputs, selects, tabs, and segmented toggles onto shared height tokens (`--control-h: 34px`, `--control-h-sm: 28px`) and unified control typography (`600 0.82rem/1 var(--font-sans)` for standard controls, `600 0.78rem/1 var(--font-sans)` for compact chips/meta actions).
   - Paired buttons (such as `Prev`/`Next` or `Rendered`/`Raw`) must share identical `min-width` and height.
