# PLAN: Cohelix, a multi-agent developer framework

**Location:** `C:\Development\Cohelix`
**Status:** Draft v0.9 (2026-12-14): named **Cohelix**, folder moved to `C:\Development\Cohelix`, public repo `github.com/Phuzakie/Cohelix` prepared (see `00_Planning/public-release.md`); Antigravity skills load through `skills.json`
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

**Takeaway:** `AGENTS.md` + `SKILL.md` covers both primary agents. Antigravity reads `AGENTS.md` natively; Claude Code needs a one-line `CLAUDE.md` bridge. Skills need linking into two places: `.claude\skills` and `.agents\skills`.

---

## 3. Target folder structure

Existing top-level folders are kept. New content goes inside them. Items marked ✓ exist on disk (as of 2026-12-14); the rest are planned.

```
C:\Development\Cohelix\
├── AGENTS.md                      # ✓ Root hub all agents read (hand-kept, short)
├── CLAUDE.md                      # ✓ Adapter: @AGENTS.md + @imports of the always-on rules
├── GEMINI.md                      # ✓ Adapter: Antigravity-only notes (optional, short)
├── 90_AI_FRAMEWORK\                # ✓ [Andre] Parameters of the AI partnership
│   ├── README.md                  # ✓
│   └── LANES.md                   # ✓ Final agent lanes
├── CHANGELOG.md                   # ✓ Every framework change, tagged with agent + lane
├── README.md                      # For humans: what this is, how to use it
│
├── 00_Planning\                   # [Claude lane]
│   ├── PLAN.md                    # ✓ This document
│   ├── ROADMAP.md                 # Phase checklist / status
│   └── decisions\                 # ADRs: 0001-use-agents-md.md, ...
│
├── 01_Branding\                   # [AG lane] Brand voice, naming, colours, icons, Two-Root Projects\<ProjectName>\ layout, brand registry
├── 03_Technical\                  # [Claude lane] Design docs, architecture standards, stack choices
│   ├── README.md                  # ✓ Index of 03_Technical
│   ├── standards\                 # ✓ How things must be done (rules link here)
│   │   ├── git-workflow.md        # ✓
│   │   ├── local-dev-servers.md   # ✓
│   │   └── project-layout.md      # ✓
│   ├── patterns\                  # ✓ Reusable how-to solutions, not mandatory
│   │   ├── editing-config-files.md   # ✓
│   │   ├── static-file-server.md     # ✓
│   │   └── windows-processes.md      # ✓
│   ├── registry\                  # ✓ Shared lookups across all projects
│   │   └── ports.md               # ✓ Port allocations
│   ├── projects\                  # ✓ Project-specific material only
│   │   └── developerdock\         # ✓ overview.md, devdock-json.md
│   ├── templates\                 # Doc templates (ADR, design doc, proposal, PR description)
│   └── agent-compatibility.md     # Living version of the table in section 2
│
├── 04_Design\                     # ✓ [AG lane] Graphic + web design standards, UI patterns, layout grids
│
├── 91_AI_INSTRUCTIONS\            # [Claude lane] CANONICAL rules (single source of truth)
│   ├── README.md                  # ✓ Index + how rules are written
│   ├── core\                      # ✓ Always-on rules for every agent, every project
│   │   ├── 00-identity.md         # Who I am, how I like to work, tone
│   │   ├── 05-lanes.md            # Agent lanes: who may edit what
│   │   ├── 10-workflow.md         # ✓ Plan → implement → test → commit discipline
│   │   ├── 15-writing.md          # ✓ No em-dashes
│   │   ├── 20-code-quality.md
│   │   ├── 30-git.md              # ✓
│   │   └── 40-safety.md           # ✓ What agents must never do without asking
│   ├── languages\                 # ✓ Scoped rules
│   │   └── csharp.md              # ✓ (typescript.md, python.md ... as needed)
│   ├── domains\                   # ✓ Scoped rules
│   │   ├── local-dev-servers.md   # ✓
│   │   └── windows-desktop-apps.md   # ✓
│   └── agents\                    # Agent-specific quirks ONLY (claude.md, antigravity.md)
│
├── 92_AI_SKILLS\                  # [owner per skill] CANONICAL skills (Agent Skills format)
│   ├── README.md                  # Skill index + authoring guide
│   ├── add-dev-server\            # ✓ [claude] SKILL.md
│   ├── <skill-name>\
│   │   ├── SKILL.md               # Front matter: name, description; body: steps
│   │   ├── reference\             # Optional supporting docs
│   │   └── scripts\               # Optional helper scripts
│   └── ...
│
├── 93_AI_REQUESTS\                # [shared inbox] Requests between agents and humans (replaces 00_Planning/proposals)
│   ├── README.md                  # Index of open requests + how to write one
│   ├── TEMPLATE.md                # Front matter + What/Why/Impact skeleton
│   ├── YYYY-MM-DD-<from>-<topic>.md
│   └── archive\                   # Done and declined requests
│
├── 99_AI_RECYCLE_BIN\             # ✓ [Andre] Stale files no agent needs any more; move them here instead of deleting. Andre empties it
│
├── _WebView\                      # ✓ Local HTML tracker of the framework (refresh.cmd rebuilds data.js)
│
└── tools\                         # ✓ Sync/generate scripts
    ├── sync-adapters.ps1          # ✓ Links skills, user-level CLAUDE.md import, generates ~/.gemini/AGENTS.md
    └── install-into-project.ps1   # Wires framework into a code repo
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
- **Lane rules** (read anything, propose outside your lane, check proposals at session start, Andre overrides, sign changes) are in `90_AI_FRAMEWORK/LANES.md` and will be mirrored as `91_AI_INSTRUCTIONS/core/05-lanes.md`.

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
1. **Andre:** the proposing agent ends its reply with a one-line notice naming the proposal file.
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

`AGENTS.md` is the hub. It is either:

- **Option A (simple, recommended to start):** hand-written, short, and links to each core rule file. Agents follow links reasonably well, and nothing needs generating.
- **Option B (robust, later):** generated by `tools/sync-adapters.ps1`, which concatenates all `scope: always` rules into one file with a "do not edit, generated" header. This guarantees every agent sees the full text without following links.

Start with A, move to B in Phase 4 once the rule set stabilises.

### 6.2 Adapters

`CLAUDE.md`:
```markdown
@AGENTS.md

<!-- Claude-only additions below; keep minimal -->
@91_AI_INSTRUCTIONS/agents/claude.md
```

Antigravity reads `AGENTS.md` directly. `GEMINI.md` (optional) holds only AG-specific notes:
```markdown
<!-- Antigravity-only additions; shared rules live in AGENTS.md -->
See 91_AI_INSTRUCTIONS/agents/antigravity.md
```

Adapters for secondary agents (`.github/copilot-instructions.md`, `.cursor/rules/*.mdc`) are only created if I start using those tools. Codex reads `AGENTS.md` natively already.

### 6.3 Skills

Agents look for skills in their own folders: Claude in `.claude\skills\`, Antigravity in `.agents\skills\` (project) or `~\.gemini\config\skills\` (global). Rather than copying, the sync script creates **directory junctions** (Windows `mklink /J`, no admin rights needed) from each agent's skills folder to `92_AI_SKILLS\<skill>`. Editing the canonical skill updates every agent instantly.

**Skills are installed globally (confirmed).** `sync-adapters.ps1` junctions every `92_AI_SKILLS\<skill>` into:
- `%USERPROFILE%\.claude\skills\<skill>` (Claude Code)
- `%USERPROFILE%\.gemini\config\skills\<skill>` (Antigravity)

so every skill is available in every project with no per-project setup. Project repos never copy framework skills; a project may add its own project-only skills in its own `.claude\skills` / `.agents\skills`.

**Core rules go global too (done 2026-12-14):** the user-level `%USERPROFILE%\.claude\CLAUDE.md` imports the framework's `CLAUDE.md` (which imports `AGENTS.md` and the always-on rules), and `sync-adapters.ps1` generates `%USERPROFILE%\.gemini\AGENTS.md` with the hub and always-on rules inlined, since Antigravity doesn't follow links. `%USERPROFILE%\.gemini\GEMINI.md` stays Andre's own file. Together this means core rules and lanes apply everywhere. `install-into-project.ps1` then only creates a project `AGENTS.md` (stack, commands, coding agent) and a `CLAUDE.md` that imports it.

### 6.4 Layering in a code project

```
Framework core rules  (global, from 91_AI_INSTRUCTIONS/core)
   + language/domain rules  (picked per project)
   + project AGENTS.md  (project-specific facts: stack, commands, structure)
```

Project rules win where they conflict with framework rules, and say so explicitly.

---

## 7. Phases

### Phase 0 – Decide (this week)
- [x] Confirm primary agents: Claude + Antigravity, with lanes.
- [ ] Confirm Windows-only vs. also macOS/Linux/WSL (affects junctions vs. symlinks).
- [x] `git init` the Framework folder (confirmed; public remote `github.com/Phuzakie/Cohelix` from 2026-12-14, pushed by Andre). Add a `.gitignore` for OS/editor junk. Back up by including the folder in normal machine backups.
- [ ] Record decisions as ADRs: 0001 use AGENTS.md as hub, 0002 use SKILL.md format, 0003 junctions for skills, 0004 agent lanes, 0005 cross-lane proposals.

### Phase 1 – Skeleton
- [ ] Create subfolders from section 3 with a `README.md` in each.
- [ ] Write `README.md` at root (human guide).
- [x] `90_AI_FRAMEWORK/LANES.md`, `CHANGELOG.md`, `04_Design/` created.
- [x] Write root `AGENTS.md` (Option A) and `CLAUDE.md` / `GEMINI.md` adapters.
- [x] Create `93_AI_REQUESTS/` with `README.md` index and `TEMPLATE.md` (`archive/` is created when the first request closes).
- [x] Add the "check the requests inbox at session start" instruction to root `AGENTS.md`.

### Phase 2 – Core content
- [ ] Write the core rule files (identity, lanes, workflow, code quality, git, safety). *[Claude]*
- [ ] Write 2–3 standards in `03_Technical/standards` that rules link to. *[Claude]*
- [ ] Write the first technical skills: `write-design-doc`, `create-adr`, `project-bootstrap`. *[Claude]*
- [x] Write `01_Branding` voice/naming/colour guide, icons guide, and the Two-Root `Projects\<ProjectName>\` brand and docs layout, plus `app-icon-generator` skill. *[Antigravity]*
- [x] Write `91_AI_INSTRUCTIONS/agents/antigravity.md`. *[Antigravity]*

### Phase 3 – Wire up agents
- [x] Write `tools/sync-adapters.ps1` (junction skills into `.claude\skills` and `.gemini\config\skills`; user-level `CLAUDE.md` import; generated `~/.gemini/AGENTS.md`).
- [ ] Test both agents: open the Framework folder, ask "what rules are you following?" and "list your skills". Record results in `03_Technical/agent-compatibility.md`.
- [ ] Fix gaps with the smallest possible agent-specific adapter.

### Phase 4 – Use in real projects
- [ ] Write `tools/install-into-project.ps1`.
- [ ] Apply to one Claude project and to TheCultists (Antigravity); note friction.
- [ ] Switch `AGENTS.md` to generated mode (Option B) if link-following proves unreliable.
- [ ] Add language/domain rule files as projects need them.

### Phase 5 – Maintain
- [ ] Quarterly review: re-check agent support table, prune rules that agents ignore or that no longer matter.
- [ ] When an agent repeats a mistake, add or sharpen a rule (and note it in the rule's history).
- [ ] Keep a `CHANGELOG.md` at root.

---

## 8. Open questions for Andre

1. ~~Which agents do you use?~~ Answered: Claude + Antigravity, with lanes.
2. ~~Global or per-project?~~ Answered: skills global. Assumed: core rules global as well.
3. **Windows only?** Assumed yes (junctions). Tell me if WSL or macOS matters.
4. ~~Git hosting?~~ Answered: public GitHub repo `Phuzakie/Cohelix` (2026-12-14; earlier answer was local git only).
5. ~~Branding/icons~~ Answered: Antigravity owns them. Assumed: Claude reads and applies them when producing UI or docs.
6. ~~Cross-lane edits~~ Answered: proposals in `93_AI_REQUESTS/`, with notification.

---

## 9. Success criteria

- Changing one rule file changes behaviour in Claude and Antigravity, with no copy-pasting.
- Each agent, asked who owns a folder, answers correctly from `90_AI_FRAMEWORK/LANES.md`.
- A new skill added to `92_AI_SKILLS` is available in every agent after one sync (or instantly via junctions).
- A new code project is wired to the framework in under a minute.
- Every agent, when asked, can name the core rules it is following.
