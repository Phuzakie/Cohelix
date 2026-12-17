# devdock.json and profile reference

Source of truth: `Core/DevProfile.cs` and the README in DeveloperDock (2026-12-14). Standard for when to use it: [standards/local-dev-servers.md](../../standards/local-dev-servers.md).

A **profile** lives in DeveloperDock (`profiles/*.json` or added in Settings). A **`devdock.json`** lives at a project's root. Same format; the file is read with comments and trailing commas allowed, property names case-insensitive.

## Top level

| Field | Profile | devdock.json | Notes |
|---|---|---|---|
| `name` | required | optional (folder name) | Tile title |
| `projectFolder` | required | optional (the file's folder) | Relative paths resolve beside the JSON |
| `icon` | required, existing `.ico` | optional | Tile art |
| `services` | required | required | Ordered; unique ids and ports |
| `publish` | optional | optional | e.g. `["Cloudflare Pages · my-site (Git integration)"]` |
| `section` | optional | optional | Apps, Games, Static Sites, Utilities or Wikis; overrides detection, a choice in the app still wins |

## Service

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Letters, digits, `-`, `_`. Names log files |
| `name` | yes | Label |
| `port` | yes | 1–65535, unique in the file |
| `url` | yes | Readiness URL: `http(s)`, host `127.0.0.1`, `localhost` or `[::1]`, same port, no user info |
| `openUrl` | no | Browser target; defaults to `url`; same rules |
| `command` | yes | `{ "executable": "...", "arguments": ["...", "..."] }`; one argument per string |
| `kind` | no | Server type shown (Vite, ASP.NET, Static site…); else from detection, else "Profile" |
| `workingDirectory` | no | Defaults to the project folder |
| `environment` | no | Added to the inherited environment. No secrets |
| `requiredFiles` | no | Checked before start, relative to the working directory |
| `prerequisitePorts` | no | Loopback ports that must already listen (e.g. `5432`) |
| `expectedStatus` | no | 2xx; default 200 |
| `startupTimeoutSeconds` | no | 1–1800; default 180 |

## Placeholders

| Placeholder | Becomes | Where |
|---|---|---|
| `{port}` | the service's `port` | `url`, `openUrl`, executable, arguments, environment |
| `{projectFolder}` | the project folder | executable, arguments, working dir, required files, environment |
| `{profileFolder}` | the JSON file's folder | same |
| `{devdock}` | DeveloperDock's own exe | same; use with `--serve` |
| `%VARIABLE%` | Windows environment variable | same |

## Rules of thumb

- Prefer running the tool's own script with an absolute path (`node.exe {projectFolder}/node_modules/vite/bin/vite.js ...`) over `cmd.exe /c npm run dev`: the absolute path lets DeveloperDock prove ownership of a server started outside it, and `requiredFiles` can check that `npm install` ran.
- List `.env` files in `requiredFiles` so a missing one fails early with a clear message.
- Commands run only when Start is pressed, but they are still code: review a `devdock.json` like a script.
