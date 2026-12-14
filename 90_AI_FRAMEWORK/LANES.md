# Agent Lanes

**Status:** Final, set by Andre on 2026-12-14
**Applies to:** Claude (Claude Code) and Antigravity (Gemini)

Andre works with two AI partners on purpose. Each does different things well, so each owns a lane. Both may update the framework, but each stays in its own lane. Neither agent is "the main one"; they are specialists.

> **In one line:** Antigravity owns how things *look*. Claude owns how things *work*.

---

## Antigravity lane: Design

### Work
- **Icons:** app icons, UI icons, favicons, icon sets.
- **Branding:** logos, colour, typography, voice, naming.
- **Graphic design:** illustrations, marketing images, UI mockups, visual assets.
- **Web design:** commercial websites, mostly HTML and CSS: layout, responsive design, visual polish.
- **Design help on Claude's games and apps** when asked: mockups, assets, styling, HTML/CSS. Feature logic stays with Claude.

### Projects
- **Everything under `C:\Development\Code\Steam`**, fully: design, code, build and release. This includes TheCultists. Claude is a guest in these projects.
- **Commercial websites:** Antigravity leads. Claude helps where a site needs real back-end or application logic.

### Framework files
- `01_Branding\`, `04_Design\` (branding, icons, `_branding\` standard, and design systems)
- `91_AI_INSTRUCTIONS\domains\` rules on design topics (e.g. `web-design.md`, `html-css.md`, `steam-games.md`), marked `owner: antigravity`
- `91_AI_INSTRUCTIONS\agents\antigravity.md`, root `GEMINI.md`
- Skills in `92_AI_SKILLS\` with `owner: antigravity` (e.g. `create-icon`, `apply-brand`, `build-landing-page`)
- `_WebView\index.html`, `_WebView\style.css` (layout and visual styling)

---

## Claude lane: Engineering and the framework

### Work
- **Everything not in the Design lane:** application code, back ends, tooling, scripts, builds, data, infrastructure, testing.
- **The framework itself:** structure, conventions, planning, sync tooling.

### Projects
- **All projects outside `C:\Development\Code\Steam` that are not commercial websites** (e.g. DeveloperDock).
- **The back-end or logic side of a commercial site**, when it has one.

### Framework files
- `00_Planning\`, `03_Technical\`, `tools\`
- Root files: `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md`, `README.md`
- `91_AI_INSTRUCTIONS\core\`, `languages\`, and all non-design `domains\`
- `91_AI_INSTRUCTIONS\agents\claude.md`
- Skills in `92_AI_SKILLS\` with `owner: claude` (e.g. `add-dev-server`, `write-design-doc`)
- `_WebView\app.js`, `_WebView\build-data.ps1`, `_WebView\refresh.cmd`, `_WebView\README.md` (tracker logic and data)

---

## Ownership at a glance

| Area | Owner |
|---|---|
| `90_AI_FRAMEWORK\` (this folder) | **Andre**. Agents propose, Andre decides |
| `00_Planning\`, `03_Technical\`, `tools\`, root files | Claude |
| `01_Branding\`, `04_Design\` | Antigravity |
| `91_AI_INSTRUCTIONS\core\`, `languages\` | Claude (Antigravity proposes changes) |
| `91_AI_INSTRUCTIONS\domains\<file>` | By topic: design → Antigravity, everything else → Claude (`owner` in front matter) |
| `91_AI_INSTRUCTIONS\agents\<agent>.md` | That agent |
| `92_AI_SKILLS\<skill>` | The skill's `metadata.owner` |
| `93_AI_REQUESTS\` | Shared inbox: anyone adds a request; the addressee closes it |
| `_WebView\` | Split: logic & data (`app.js`, `build-data.ps1`) → Claude; layout & styling (`index.html`, `style.css`) → Antigravity |
| `C:\Development\Code\Steam\**` (incl. TheCultists) | Antigravity, fully |
| Commercial websites | Antigravity leads; Claude for back-end/logic |
| All other code projects | Claude; Antigravity helps with design |

---

## How the lanes meet

1. **Read anything, write only in your lane.** Lanes restrict writing, not reading. Claude reads `01_Branding` and `04_Design` when building UI; Antigravity reads `03_Technical` when writing code.
2. **Outside your lane, propose.** Don't edit another lane's files. Write a request in `93_AI_REQUESTS\YYYY-MM-DD-<agent>-<topic>.md` (from, to, status, files; what, why, impact), add a row to the open requests table in `93_AI_REQUESTS\README.md`, and tell Andre in your reply.
3. **Check your inbox.** At the start of a framework session, check the open requests table in `93_AI_REQUESTS\README.md` for open requests addressed to you (or any) and mention them before other work.
4. **Design in Claude's projects:** Claude builds UI from existing branding and design standards. For anything new visually (icons, mockups, a fresh look), Claude opens a request for Antigravity in `93_AI_REQUESTS\` rather than inventing it.
5. **Engineering in Antigravity's projects:** Antigravity follows `03_Technical` standards and the core rules, unless the project's own `AGENTS.md` says otherwise. Steam projects may set their own rules, since they belong fully to Antigravity.
6. **Shared registries** (e.g. `03_Technical\registry\ports.md`): either agent may add entries for its own projects without a proposal, but not change the other agent's entries.
7. **When unsure whose it is:** the user-visible result decides. Look and feel go to Antigravity; behaviour and data go to Claude. If it's still unclear, ask Andre.
8. **Andre overrides lanes.** A direct instruction from Andre always wins. The agent logs it in `CHANGELOG.md` as `cross-lane (requested)`.
9. **Sign your work.** Every `CHANGELOG.md` entry and commit message starts with `[claude]` or `[antigravity]`.
