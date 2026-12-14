---
name: add-dev-server
description: Use when a project under C:\Development\Code gets a new local web, API, game or static-site server, or needs a devdock.json or a port change.
metadata:
  owner: claude
---

# Add a local dev server

Gives a server a port from the agreed ranges and declares it so DeveloperDock and plain `npm run dev` agree.

Read first: `03_Technical/standards/local-dev-servers.md`, `03_Technical/registry/ports.md`, and for the file format `03_Technical/projects/developerdock/devdock-json.md`.

## Inputs

- The project folder and the server(s) to add: kind (Vite, Angular, ASP.NET, Node API, game server, static site, MkDocs), and how it starts.

## Steps

1. **Pick the range** for the server's kind from the standard. Plain Node: serves files or HTML → front end; API framework without files → API.
2. **Pick the port**: the next free one in that range per `registry/ports.md`. Skip 8084 and anything below 1024 or from 49152.
3. **Set it in the tool's own config** with the exact shape from the standard (Vite `server.port` + `strictPort: true`; `angular.json` serve `port`; `launchSettings.json`; `Number(process.env.PORT || N)`; `mkdocs.yml` `dev_addr`). Bind `127.0.0.1`. Edit only the value; keep the file's formatting, encoding and line endings.
4. **Write or extend `devdock.json`** at the project root: `id`, `name`, `port`, `url` with `{port}`, `command`. Static sites use `{devdock} --serve {projectFolder} --port {port}`. Add `requiredFiles` for `node_modules` entry points and `.env` files, and `prerequisitePorts` for databases.
5. **Update `registry/ports.md`** (row and "Next free" line). That file is in the Framework, Claude's lane: add a `CHANGELOG.md` entry.
6. **Make sure** the project's `.gitignore` has `_workbench/`, `_artifacts/`, `_deployments/`.
7. **Build or start once** if Andre wants it checked; otherwise just confirm the JSON parses.

## Done when

- [ ] Port is inside its range and unique in the registry.
- [ ] Same number in `devdock.json` and the tool's config; `{port}` used in the URL.
- [ ] Server binds loopback.
- [ ] Registry and changelog updated.
- [ ] Nothing committed unless Andre asked.
