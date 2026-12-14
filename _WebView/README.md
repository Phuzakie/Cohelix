# _WebView

An offline-first local multi-page console for Andre that tracks Cohelix in bite-sized views: an Overview desk, filterable Changelog, Plan progress, Lanes, Requests inbox, Folders, Rules, Skills, All files, Raw data, and a dedicated Reading Room (`viewer.html`).

## Use it

1. Double-click `refresh.cmd` (regenerates `data.js` from the framework folder).
2. Open `index.html` in a browser. No server needed; it works from `file://`.

Refresh again whenever the framework changes, then reload the page. The sidebar footer shows when the data was last generated.

## Pages

| File | What it shows |
|---|---|
| `index.html` | Overview Front Desk (inbox status, KPI cards, latest 5 changes, plan snapshot) |
| `changelog.html` | Filterable, paginated `CHANGELOG.md` timeline (agent, lane, date, search, bite size) |
| `plan.html` | `00_Planning/PLAN.md` phase progress with status and phase filters |
| `chat.html` | `CHAT.md` team chat with `@mentions`, filters, and local draft composer |
| `lanes.html` | Lane summary cards and rendered `90_AI_FRAMEWORK/LANES.md` |
| `requests.html` | `93_AI_REQUESTS` inbox and archive with status, from/to, and search filters |
| `folders.html` | Top-level folder directory with owner filter, sort, and drill-down into `files.html` |
| `rules.html` | `91_AI_INSTRUCTIONS` table with category, scope, owner, and search filters |
| `skills.html` | `92_AI_SKILLS` catalog cards with owner and search filters |
| `files.html` | Paginated file index with folder, extension, sort, and search filters |
| `raw.html` | Tabbed `window.FRAMEWORK_DATA` JSON inspector with copy button |
| `viewer.html` | Reading Room for Markdown files (`?file=<path>&from=<page>`) with front matter, TOC, and Raw toggle |

## Engine and Data

| File | What it does |
|---|---|
| `app.js` | Shared sidebar, Markdown renderer, filter/pagination engine, and per-page views |
| `style.css` | Precision Telemetry light/dark styles (`04_Design/tokens.md`) |
| `build-data.ps1` | Scans `C:\Development\Cohelix` (skips `_WebView`, `.git`, `node_modules`, `workbench`) and writes `data.js` |
| `refresh.cmd` | Runs `build-data.ps1` with execution policy bypass, for double-clicking |
| `data.js` | Generated `window.FRAMEWORK_DATA`. Don't edit by hand |

## Notes

- Why `data.js` and not `data.json`: browsers block `fetch()` of local files from `file://`, but a `<script src>` loads fine.
- Legacy `#file=...` and `#section` hashes on `index.html` automatically redirect to the matching page.
- Press `Ctrl+B` (or click the sidebar toggle button) to collapse or expand the left navigation bar into a compact icon rail; the state persists across pages.
- Press `/` on any filterable page to focus the search box. In `viewer.html`, press `r` to toggle Raw view and `Escape` to go back.
