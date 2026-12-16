# PLAN: Cohelix, a multi-agent developer framework

**Location:** `C:\Development\Cohelix`
**Status:** v1.0 (2026-12-15): Phases 0 to 3 done; Cohelix is public at `github.com/Phuzakie/Cohelix`; both agents load it globally. Phase 4 (use in real projects) is next. Open decisions in section 8.
**Owner:** Andre

---

## 1. Goal

Build one personal framework of rules, instructions, skills and design docs that every AI agent I use reads the same way. I write a rule once, and every agent follows it.

**Primary agents (confirmed):**
- **Claude (Claude Code):** owns engineering and the framework itself, and codes all other projects.
- **Antigravity (AG, Gemini):** owns design (icons, branding, graphic and web design) and all Steam games, including TheCultists.

Other agents (Codex, Copilot, Cursor, Gemini CLI) are secondary. The structure supports them at no extra cost, but they get no dedicated work until I start using them.

### Principles

1. **Single source of truth.** Every rule, instruction and skill lives in exactly one canonical file. Agent-specific files never contain original content; they point to or are generated from the canonical source.
2. **Open standards first.** Prefer formats several agents already read natively: `AGENTS.md` for instructions and `SKILL.md` (the Agent Skills format) for skills. Only fall back to agent-specific formats when a tool requires it.
3. **Thin adapters.** Each agent gets a small adapter file whose only job is to point the agent at the canonical content.
4. **Plain Markdown.** Everything is human-readable Markdown with light YAML front matter. No build step is required to read it; a sync script is optional convenience.
5. **Portable into projects.** The framework lives in one place but can be linked or copied into any code project, with project-level rules layered on top.
6. **Lanes.** Each agent owns certain areas. Both may update the framework, but each stays in its own lane by default (see section 5).
7. **Versioned.** The whole folder is a git repo so changes to rules are reviewable and reversible. It is published as the public repo `https://github.com/Phuzakie/Cohelix`.

---

## 2. How each agent finds its instructions (current landscape)

| Agent | Instruction file it reads | Skills support | Adapter strategy |
|---|---|---|---|
| **Claude Code** (primary) | `CLAUDE.md` (does **not** read `AGENTS.md` on its own) | `SKILL.md` in `.claude/skills/` (project) or `%USERPROFILE%\.claude\skills` (global) | `CLAUDE.md` containing `@AGENTS.md` import plus Claude-only notes |
| **Antigravity** (primary) | `AGENTS.md` and `GEMINI.md` natively (project, walking up to repo root); `.agents/rules/*.md`; global `~/.gemini/AGENTS.md`, `~/.gemini/config/rules/*.md` | `SKILL.md` in `.agents/skills/<name>/` (project) or `~/.gemini/config/skills/<name>/` (global); scanned one level deep | Nothing extra for `AGENTS.md`; optional thin `GEMINI.md` for AG-only notes |
| Codex (OpenAI) | `AGENTS.md` (native) | `SKILL.md` | None needed beyond `AGENTS.md` |
| GitHub Copilot | `AGENTS.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` | `SKILL.md` | `AGENTS.md`; optional thin `copilot-instructions.md` pointer |
| Cursor | `AGENTS.md`, `.cursor/rules/*.mdc` | `SKILL.md` | `AGENTS.md`; generate `.mdc` only for rules that need glob scoping |
| Gemini CLI | `GEMINI.md` by default; configurable to `AGENTS.md` | `SKILL.md` | Set `contextFileName` to `AGENTS.md` in settings, or thin `GEMINI.md` |

*This table changes often. Re-check it each quarter (see Phase 5) and record changes in `03_Technical/agent-compatibility.md`.*

**Takeaway:** `AGENTS.md` + `SKILL.md` covers both primary agents. Antigravity reads `AGENTS.md` natively; Claude Code needs a one-line `CLAUDE.md` bridge. Skills reach Claude through junctions in `%USERPROFILE%\.claude\skills` and Antigravity through `%USERPROFILE%\.gemini\config\skills.json` (see `03_Technical/agent-compatibility.md`).

---

## 3. Folder structure

Items marked ✓ exist on disk (checked 2026-12-15); the rest are planned. `02_Icons` was merged into `01_Branding` on 2026-12-14.

```
C:\Development\Cohelix\
├── AGENTS.md                      # ✓ Root hub all agents read (hand-kept, short)
├── CLAUDE.md                      # ✓ Adapter: @AGENTS.md + @imports of the always-on rules
├── GEMINI.md                      # ✓ [AG] Adapter: points to AGENTS.md and agents/antigravity.md
├── README.md                      # ✓ For humans (public repo landing page)
├── CHANGELOG.md                   # ✓ Every framework change, tagged with agent + lane
├── CHAT.md                        # ✓ Shared chat log (shown on the _WebView Chat tab)
│
├── 00_Planning\                   # [Claude]
│   ├── PLAN.md                    # ✓ This document
│   └── decisions\                 # ADRs, only if kept (section 8)
│
├── 01_Branding\                   # ✓ [AG] Voice, colour, icons, Two-Root Projects\<ProjectName>\ layout, brand registry, brand book PDF, templates
├── 03_Technical\                  # ✓ [Claude] Standards, patterns, registries, project notes
│   ├── README.md                  # ✓
│   ├── agent-compatibility.md     # ✓ How each agent actually loads Cohelix
│   ├── standards\                 # ✓ git-workflow, local-dev-servers, project-layout
│   ├── patterns\                  # ✓ editing-config-files, static-file-server, windows-processes
│   ├── registry\                  # ✓ ports.md
│   ├── projects\                  # ✓ developerdock\ (overview, devdock-json)
│   └── templates\                 # Doc templates (design doc, ADR, PR description)
│
├── 04_Design\                     # ✓ [AG] README, layout, tokens
│
├── 90_AI_FRAMEWORK\               # ✓ [Andre] README, LANES.md (the authority on lanes)
├── 91_AI_INSTRUCTIONS\            # ✓ Canonical rules
│   ├── README.md                  # ✓ Index
│   ├── core\                      # ✓ 10-workflow, 15-writing, 30-git, 40-safety (always on)
│   ├── languages\                 # ✓ csharp.md (typescript.md, python.md as needed)
│   ├── domains\                   # ✓ branding [AG], ui-layout [AG], local-dev-servers, windows-desktop-apps
│   └── agents\                    # ✓ antigravity.md [AG]; claude.md only if Claude needs quirks
├── 92_AI_SKILLS\                  # ✓ Canonical skills, one folder deep
│   ├── README.md                  # Skill index + authoring guide
│   ├── add-dev-server\            # ✓ [claude]
│   └── app-icon-generator\        # ✓ [antigravity]
├── 93_AI_REQUESTS\                # ✓ Shared inbox: README (tables + workflow), TEMPLATE, archive\
├── 99_AI_RECYCLE_BIN\             # ✓ [Andre] Stale files nobody needs; move here instead of deleting. Andre empties it
│
├── _WebView\                      # ✓ Local dashboard (logic: Claude, look: AG); refresh.cmd rebuilds data.js
└── tools\                         # ✓ [Claude]
    ├── sync-adapters.ps1          # ✓ Skill junctions (Claude), skills.json (AG), ~/.claude/CLAUDE.md import, generated ~/.gemini/AGENTS.md
    └── install-into-project.ps1   # Phase 4
```

### What goes where in `03_Technical`

- **standards/**: mandatory ways of working; rules in `91` link here for detail.
- **patterns/**: proven solutions to reuse when they fit; optional.
- **registry/**: shared facts that must not collide across projects (ports, names, IDs). Check before allocating; update when you allocate.
- **projects/<name>/**: material that only applies to one project. If something here turns out to be general, move it to standards or patterns.

### Why rules and skills are separate

- **Rules (91)** are always-on or context-scoped guidance: "how to behave". Agents load them every session, so keep them short.
- **Skills (92)** are on-demand procedures: "how to do X". Agents load only the name and description until the skill is needed, so they can be long and detailed.

Rule of thumb: if it applies to most tasks, it is a rule; if it is a multi-step procedure for a specific job, it is a skill.

---

## 4. Conventions

### 4.1 Rule files (`91_AI_INSTRUCTIONS`)

Each rule file starts with YAML front matter so tools (and a sync script) can scope it:

```yaml
---
id: code-quality
title: Code quality
scope: always            # always | glob | manual
globs: []                # e.g. ["**/*.cs"] when scope: glob
agents: all              # all | [claude, antigravity]
owner: claude            # lane owner: claude | antigravity
version: 1
---
```

- Write rules as short, imperative bullets ("Use X", "Never Y"). Include the *why* in one line when it is not obvious.
- One topic per file. Number prefixes (`00-`, `10-`) set load order in the generated `AGENTS.md`.
- Keep the total always-on set small (target under ~300 lines combined). Agents follow fewer, clearer rules better.
- Agent-specific content goes only in `agents\<agent>.md` and must explain why it can't be generic.

### 4.2 Skill folders (`92_AI_SKILLS`)

Follow the Agent Skills `SKILL.md` format exactly so every supporting agent can use them unchanged:

```yaml
---
name: write-design-doc
description: Use when asked to write or update a design document for a feature or system.
metadata:
  owner: claude          # lane owner: claude | antigravity
---
```

- Branding and icon skills (e.g. `apply-brand-voice`, `app-icon-generator`) are owned by Antigravity; technical and framework skills by Claude. Both agents can *use* every skill.
- Keep skills one folder deep (`92_AI_SKILLS\<name>\SKILL.md`): Antigravity only scans one level.

- Folder name = `name` = kebab-case.
- `description` says *when* to use the skill, in one sentence. This is what triggers it.
- Body: numbered steps, inputs, outputs, and a "done when" checklist.
- Reference large material from `reference\` rather than inlining it.
- Skills may point to standards in `03_Technical` and branding in `01_Branding` instead of copying them.

### 4.3 Design docs and standards (`03_Technical`)

- Rules *summarise*; standards *explain*. A rule like "Follow the git workflow" links to `03_Technical/standards/git-workflow.md`.
- Decisions about the framework itself go in `00_Planning/decisions/NNNN-title.md` (ADR format: context, decision, consequences).

### 4.4 Naming

- Folders and files: kebab-case, no spaces (except the existing numbered top-level folders).
- Numbered prefixes only where order matters.
- Dates in ISO format (`2026-12-14`).

---

## 5. Lanes (agent ownership)

**Final lanes live in `90_AI_FRAMEWORK/LANES.md`** (owner: Andre). That file is the authority; this section only summarises it.

- **Antigravity: Design.** Icons, branding, graphic design, web design (commercial sites, mostly HTML/CSS). Owns everything under `C:\Development\Code\Steam` fully, including TheCultists. Framework: `01_Branding`, `04_Design`, design `domains` rules, its own agent file and skills.
- **Claude: Engineering and the framework.** Everything else: app code, back ends, tooling, builds, testing, and the framework's structure. Framework: `00_Planning`, `03_Technical`, root files, `tools`, core/languages rules, non-design domains, its own agent file and skills.
- **`90_AI_FRAMEWORK`:** owned by Andre; agents propose changes.
- **Lane rules** (read anything, propose outside your lane, check proposals at session start, Andre overrides, sign changes) are in `90_AI_FRAMEWORK/LANES.md`. They are not copied into a `core/05-lanes.md` rule: the hub points every agent at LANES.md, and a copy would break the single source.

### Cross-lane proposals and requests (confirmed; inbox moved to `93_AI_REQUESTS` on 2026-12-14)

**Where:** `93_AI_REQUESTS/YYYY-MM-DD-<from-agent>-<topic>.md`, one file per proposal. Template in `93_AI_REQUESTS/TEMPLATE.md`. The same inbox also carries requests from Andre to an agent and from an agent to Andre (`from`/`to` may be `andre`):

```yaml
---
from: claude             # proposing agent
to: antigravity          # owning agent (lane owner)
status: open             # open | accepted | done | declined
created: 2026-12-14
files: [01_Branding/colours.md]
---
```
Body: **What** (the change, ideally as exact text or a diff), **Why**, and **Impact** (what else depends on it).

**Notify, as far as each channel allows:**
1. **Andre:** the proposing agent ends its reply with a one-line notice naming the proposal file, and appends a line to `CHAT.md` that `@`s the target.
2. **The owning agent:** agents can't message each other directly, so the root `AGENTS.md` tells every agent to check `93_AI_REQUESTS/` at the start of a framework session for `status: open` files addressed to it, and mention them before doing other work.
3. **Index:** `93_AI_REQUESTS/README.md` lists open proposals in a table (from, to, topic, status). The proposer adds a row; the owner updates it.

**Closing:** the owner applies or rejects the proposal, sets `status`, adds a one-line resolution at the bottom, and logs it in `CHANGELOG.md`. Done and declined requests move to `93_AI_REQUESTS/archive/`. Full workflow: `93_AI_REQUESTS/README.md`.

### Project assignment

| Project | Lead agent |
|---|---|
| `C:\Development\Code\Steam\*` (all Steam games) | Antigravity, fully |
| Commercial websites | Antigravity (Claude for back-end/logic) |
| Everything else (e.g. DeveloperDock) | Claude |

Each project's own `AGENTS.md` names its coding agent, so the other agent knows it is a guest there.

---

## 6. How agents consume the framework

### 6.1 The root `AGENTS.md`

`AGENTS.md` is hand-written and short (option A). Each agent still gets the full always-on text without following links:

- **Claude Code:** the root `CLAUDE.md` `@`-imports `AGENTS.md` and every always-on core rule.
- **Antigravity:** `sync-adapters.ps1` generates `%USERPROFILE%\.gemini\AGENTS.md` with the hub, the always-on core rules and `agents/antigravity.md` inlined (option B, for Antigravity only).

### 6.2 Adapters

- Root `CLAUDE.md`: `@AGENTS.md` plus `@91_AI_INSTRUCTIONS/core/*.md` imports. Add `@91_AI_INSTRUCTIONS/agents/claude.md` only if Claude ever needs its own quirks file.
- Root `GEMINI.md` (Antigravity's): points to `AGENTS.md` and `91_AI_INSTRUCTIONS/agents/antigravity.md`.
- Secondary agents (`.github/copilot-instructions.md`, `.cursor/rules/*.mdc`) get adapters only if Andre starts using them. Codex reads `AGENTS.md` natively.

### 6.3 Global install (done 2026-12-14)

`tools/sync-adapters.ps1` wires everything at user level, so every project gets Cohelix with no per-project setup:

| Agent | Rules | Skills |
|---|---|---|
| Claude Code | `%USERPROFILE%\.claude\CLAUDE.md` imports `<Cohelix>/CLAUDE.md` | Junction per skill in `%USERPROFILE%\.claude\skills\` |
| Antigravity | Generated `%USERPROFILE%\.gemini\AGENTS.md` (Andre's own `GEMINI.md` untouched) | `%USERPROFILE%\.gemini\config\skills.json` entry for `92_AI_SKILLS` (Antigravity skips junctions) |

Run it again after adding a skill or an always-on rule, or after moving the folder. Project repos never copy framework skills; a project may add its own project-only skills.

### 6.4 Layering in a code project

```
Cohelix core rules  (global, from 91_AI_INSTRUCTIONS/core)
   + language/domain rules  (picked per file type or topic)
   + project AGENTS.md  (stack, commands, coding agent, Canonical Brand & Docs Folder)
```

Project rules win where they conflict with Cohelix, and say so explicitly. `install-into-project.ps1` (Phase 4) will only create the project `AGENTS.md` and a `CLAUDE.md` that imports it.

---

## 7. Phases

### Phase 0: Decide (done)
- [x] Confirm primary agents: Claude + Antigravity, with lanes (final in `90_AI_FRAMEWORK/LANES.md`).
- [x] Git repo with `.gitignore`; public at `github.com/Phuzakie/Cohelix`, pushed by Andre.
- [ ] ~~Confirm Windows-only~~ Moved to section 8.
- [ ] ~~Record decisions as ADRs~~ Moved to section 8 (CHANGELOG and this plan have recorded every decision so far).

### Phase 1: Skeleton (done)
- [x] Top-level folders from section 3, each with a `README.md` except `00_Planning` (this plan is its index) and `92_AI_SKILLS` (README still to write, Phase 2).
- [x] Root `README.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `CHANGELOG.md`.
- [x] `90_AI_FRAMEWORK/LANES.md`, `04_Design/`, `93_AI_REQUESTS/` (README, TEMPLATE, archive), `99_AI_RECYCLE_BIN/`.
- [x] Inbox check at session start, and the request-to-`CHAT.md` rule, in `AGENTS.md`.

### Phase 2: Core content
- [x] Core rules: workflow, writing, git, safety. *[Claude]*
- [ ] ~~`core/05-lanes.md`~~ Dropped: LANES.md is the single source (section 5).
- [ ] `core/00-identity.md` and `core/20-code-quality.md`. *[Claude]* (section 8, question 3)
- [x] Standards in `03_Technical/standards` that rules link to (git workflow, local dev servers, project layout). *[Claude]*
- [x] First technical skill: `add-dev-server`. *[Claude]*
- [ ] More technical skills (`write-design-doc`, `create-adr`, `project-bootstrap`). *[Claude]* (section 8, question 3)
- [ ] `92_AI_SKILLS/README.md` (skill index + authoring guide). *[Claude]*
- [x] `01_Branding` voice, colour, icons, Two-Root `Projects\<ProjectName>\` layout, brand registry, `app-icon-generator`. *[Antigravity]*
- [x] `91_AI_INSTRUCTIONS/agents/antigravity.md`. *[Antigravity]*

### Phase 3: Wire up agents (done)
- [x] `tools/sync-adapters.ps1`: Claude skill junctions, Antigravity `skills.json`, user-level `CLAUDE.md` import, generated `~/.gemini/AGENTS.md`.
- [x] Test both agents. Antigravity confirmed rules and both skills load (2026-12-14); Claude sessions load the Cohelix hub and core rules through `~/.claude/CLAUDE.md` (2026-12-15). Recorded in `03_Technical/agent-compatibility.md`.
- [x] Fix gaps: Antigravity skipped junctions, so it uses `skills.json`.

### Phase 4: Use in real projects (next)
- [ ] Write `tools/install-into-project.ps1` (project `AGENTS.md` with stack, commands, coding agent and `Canonical Brand & Docs Folder`, plus a `CLAUDE.md` that imports it).
- [ ] Apply to one Claude project (DeveloperDock is the obvious first) and to TheCultists (Antigravity); note friction.
- [ ] Move legacy `workbench/` `artifacts/` `deployments/` folders to the `_` names where projects still use them (DeveloperDock does), only when Andre asks.
- [ ] Add language/domain rule files as projects need them.
- [x] ~~Switch `AGENTS.md` to generated mode~~ Not needed: both agents already get the full rule text (section 6.1).

### Phase 5: Maintain (ongoing)
- [ ] Quarterly review: re-check the agent table and `agent-compatibility.md`, prune rules agents ignore or no longer need. First one due 2027-03.
- [ ] When an agent repeats a mistake, add or sharpen a rule.
- [x] Keep `CHANGELOG.md` (every change, tagged).
- [ ] Chat backend for `_WebView` (request `2026-12-14-antigravity-chat-review-and-db`), when Andre says go.

---

## 8. Open questions for Andre

Answered: agents (Claude + Antigravity), global install (yes, rules and skills), git hosting (public GitHub), branding (Antigravity), cross-lane edits (requests in `93_AI_REQUESTS`), `99_AI_RECYCLE_BIN` (stale files, Andre empties).

Still open:
1. **Windows only?** Assumed yes (junctions, PowerShell). Say if WSL or macOS matters.
2. **ADRs:** keep `00_Planning/decisions/` for big decisions, or rely on CHANGELOG + this plan? Recommended: drop ADRs for now.
3. **Phase 2 leftovers:** still want `core/00-identity.md` (who you are, how you like to work), `core/20-code-quality.md`, and the skills `write-design-doc`, `create-adr`, `project-bootstrap`? Recommended: identity and code-quality yes; skills only when a real need comes up.
4. **Licence** for the public repo (none yet, so others can read but not reuse). For example MIT, or keep it unlicensed.
5. **LANES.md (yours):** make the cross-lane review rule mutual (whoever changes another lane's files at your request opens a review request for the owner)?
6. **LANES.md line 26** still says `_branding\ standard`; change it to the Two-Root `Projects\<ProjectName>\` layout?
7. **Phase 4 first project:** start `install-into-project.ps1` with DeveloperDock?

---

## 9. Success criteria

- Changing one rule file changes behaviour in Claude and Antigravity, with no copy-pasting.
- Each agent, asked who owns a folder, answers correctly from `90_AI_FRAMEWORK/LANES.md`.
- A new skill added to `92_AI_SKILLS` is available in every agent after one sync (or instantly via junctions).
- A new code project is wired to the framework in under a minute.
- Every agent, when asked, can name the core rules it is following.
