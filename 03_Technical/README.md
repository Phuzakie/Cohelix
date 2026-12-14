# 03_Technical

Claude's lane. Standards, patterns and project notes that the rules in `91_AI_INSTRUCTIONS` link to. Rules summarise; these files explain.

| Folder | Holds |
|---|---|
| `standards/` | How things are done across all projects |
| `patterns/` | Reusable technical techniques, learned in one project, useful in others |
| `registry/` | Live shared data that several projects depend on (ports) |
| `projects/<name>/` | Facts that only matter for one project |
| `templates/` | Doc templates (not yet written) |

## Contents

- `standards/project-layout.md`: code folder layout, `_branding/`, `_workbench/_artifacts/_deployments`, Clean-Stale.ps1
- `standards/git-workflow.md`: noreply email, commit message style, branches
- `standards/local-dev-servers.md`: devdock.json standard, port ranges, per-tool port config
- `registry/ports.md`: every assigned dev server port
- `patterns/windows-processes.md`: launching, job objects, ownership checks, loopback probing
- `patterns/static-file-server.md`: headers for Godot/Unity web builds, path safety
- `patterns/editing-config-files.md`: surgical edits to other tools' config
- `projects/developerdock/overview.md`: DeveloperDock architecture, commands, behaviour, known gaps
- `projects/developerdock/devdock-json.md`: profile and devdock.json field reference
