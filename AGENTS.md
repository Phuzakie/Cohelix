# Cohelix: start here

Cohelix is Andre's multi-agent developer framework: one source of truth for rules, skills and standards, shared by Claude (engineering) and Antigravity (design).

Every AI agent reads this file first, in every project. It is loaded globally: Claude Code through `%USERPROFILE%\.claude\CLAUDE.md`, Antigravity through `%USERPROFILE%\.gemini\AGENTS.md`.

All paths below are relative to `C:\Development\Cohelix`. Open and read the linked files; this hub only points to them.

## 1. Who does what

- Read [90_AI_FRAMEWORK/LANES.md](90_AI_FRAMEWORK/LANES.md). In one line: **Antigravity owns how things look (icons, branding, design, all Steam games). Claude owns how things work (engineering, every other project, the framework itself).**
- `90_AI_FRAMEWORK/` belongs to Andre. Agents never edit it on their own.
- Outside your lane, don't edit: leave a request in [93_AI_REQUESTS/](93_AI_REQUESTS/README.md) and tell Andre.
- A direct instruction from Andre overrides lanes. Log it as `cross-lane (requested)`.

## 2. Check the inbox

At the start of any framework session, read the table in [93_AI_REQUESTS/README.md](93_AI_REQUESTS/README.md) for `open` requests addressed to you or to `any`, and mention them before other work. Whenever you open a request in `93_AI_REQUESTS/`, append a chat line in [CHAT.md](CHAT.md) and `@` the target.

## 3. Always-on rules

Follow these in every project:

- [91_AI_INSTRUCTIONS/core/10-workflow.md](91_AI_INSTRUCTIONS/core/10-workflow.md): build vs test, self-contained projects, `_workbench/` `_artifacts/` `_deployments/`, Two-Root `Projects\<ProjectName>\` branding, cleanup
- [91_AI_INSTRUCTIONS/core/15-writing.md](91_AI_INSTRUCTIONS/core/15-writing.md): no em-dashes, anywhere
- [91_AI_INSTRUCTIONS/core/30-git.md](91_AI_INSTRUCTIONS/core/30-git.md): noreply email, commit style, ignores, secrets
- [91_AI_INSTRUCTIONS/core/40-safety.md](91_AI_INSTRUCTIONS/core/40-safety.md): processes, deploys, deletions, backups

## 4. Rules that apply by file type or topic

Read the matching file when you touch these:

| When you work on | Read |
|---|---|
| Branding, icons, `Projects\<ProjectName>\` | [91_AI_INSTRUCTIONS/domains/branding.md](91_AI_INSTRUCTIONS/domains/branding.md) |
| C# / .NET / XAML | [91_AI_INSTRUCTIONS/languages/csharp.md](91_AI_INSTRUCTIONS/languages/csharp.md) |
| WPF desktop apps | [91_AI_INSTRUCTIONS/domains/windows-desktop-apps.md](91_AI_INSTRUCTIONS/domains/windows-desktop-apps.md) |
| Local dev servers, ports, `devdock.json` | [91_AI_INSTRUCTIONS/domains/local-dev-servers.md](91_AI_INSTRUCTIONS/domains/local-dev-servers.md) |

Full list: [91_AI_INSTRUCTIONS/README.md](91_AI_INSTRUCTIONS/README.md).

## 5. Reference

- Standards, patterns, registries and project notes: [03_Technical/README.md](03_Technical/README.md). Check [03_Technical/registry/ports.md](03_Technical/registry/ports.md) before choosing a port.
- Branding and design: `01_Branding/`, `04_Design/` (Antigravity's lane; includes icons, the Two-Root `Projects\<ProjectName>\` pattern, and `brand-registry.md`; everyone reads them before building UI).
- Skills live in `92_AI_SKILLS/<name>/SKILL.md` and are linked into each agent's global skills folder, so they are already available to you.
- The plan behind all this: [00_Planning/PLAN.md](00_Planning/PLAN.md).

## 6. Project rules come last

A project's own `AGENTS.md` / `CLAUDE.md` adds stack, commands and its coding agent. Where it contradicts this framework, the project wins, and it should say so.

## 7. Changing the framework

- Edit only in your lane, then add a line to [CHANGELOG.md](CHANGELOG.md) starting with `[claude]` or `[antigravity]`.
- Commit with the same tag at the start of the message. The repo is public (`github.com/Phuzakie/Cohelix`); Andre pushes, and nothing private or secret goes in.
- To retire a Cohelix file nobody needs any more, move it to `99_AI_RECYCLE_BIN/` instead of deleting it, and log it. Only Andre empties that folder.
- After adding or removing a skill, run `tools\sync-adapters.ps1` so every agent sees it.
