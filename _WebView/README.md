# _WebView

A barebones local web page for Andre that tracks the framework: folders, lanes, rules, skills, proposals, plan phases, every file, and `CHANGELOG.md` in readable form. The raw data behind it is shown on the page too.

## Use it

1. Double-click `refresh.cmd` (regenerates `data.js` from the framework folder).
2. Open `index.html` in a browser. No server needed; it works from `file://`.

Refresh again whenever the framework changes, then reload the page. The page header shows when the data was last generated.

## Files

| File | What it does |
|---|---|
| `index.html` | The page (sections + file viewer at `#file=<path>`) |
| `app.js` | Renders the page from `data.js`; includes a tiny Markdown renderer |
| `style.css` | Minimal styles (light/dark follows the system) |
| `build-data.ps1` | Scans `C:\Development\Framework` (skips `_WebView`, `.git`) and writes `data.js` |
| `refresh.cmd` | Runs `build-data.ps1` with execution policy bypass, for double-clicking |
| `data.js` | Generated. `window.FRAMEWORK_DATA` with every file's path, size, date, front matter and Markdown text. Don't edit by hand |

## Notes

- Why `data.js` and not `data.json`: browsers block `fetch()` of local files from `file://`, but a `<script src>` loads fine.
- The folder owner column in `app.js` mirrors the ownership table in `90_AI_FRAMEWORK/LANES.md`. If lanes change, update the `owners` map in `app.js`.
- Owner: Claude built the tool (requested by Andre, 2026-12-14). The look is functional only; restyling is Antigravity's lane (web design).
