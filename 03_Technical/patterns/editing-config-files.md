# Editing other tools' config files safely

From DeveloperDock's port writer (`Core/PortFileEditor.cs`). Applies whenever an agent or tool changes a value inside `package.json`, `vite.config.*`, `angular.json`, `launchSettings.json`, `mkdocs.yml`, a profile, or source code.

- **Surgical edits.** Change only the value (for example the port number). Never re-serialise a whole JSON or YAML file: it reorders keys, drops comments and reformats.
- **Keep encoding and line endings.** Detect the BOM and CRLF/LF before writing and write back the same.
- **Refuse when ambiguous.** If the old value appears more than once and you can't tell which one is meant, stop and say so instead of guessing.
- **Refuse while it is in use.** Don't rewrite a running service's config; ask to stop it first.
- **Update self-references.** When a port changes, also change `localhost:<old>` links, readiness URLs, arguments and environment values (`"PORT": "8096"`) that carry the old number. In `devdock.json`, `{port}` avoids this.
- **One source of truth afterwards.** Once a value is written into the file, drop any override kept elsewhere (app settings) and re-read.
- **Show the diff.** The user reviews or commits it like any other edit.

Where each tool keeps its port, and what to add when it was on its default:

| File | Edit |
|---|---|
| `package.json` script | replace `--port`, `-p`, `-l` or `PORT=`; else append `--port N` (Vite also `--strictPort`) |
| `vite.config.*` | `server.port` |
| `angular.json` | the project's `architect.serve.options.port` |
| `Properties/launchSettings.json` | `http://` application URLs |
| `mkdocs.yml` | `dev_addr` |
| server source | `PORT \|\| N`, `.listen(N)`, `app.run(port=N)` |
| profile / `devdock.json` | `port`, plus URLs, args and env holding the old number |
