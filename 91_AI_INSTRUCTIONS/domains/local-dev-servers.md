---
id: local-dev-servers
title: Local dev servers and ports
scope: glob
globs: ["**/devdock.json", "**/package.json", "**/vite.config.*", "**/angular.json", "**/launchSettings.json", "**/mkdocs.yml"]
agents: all
owner: claude
version: 1
---

# Local dev servers and ports

Applies to any project under `C:\Development\Code` that runs a local web, API or game server. Agreed 2026-12-13. Details: [03_Technical/standards/local-dev-servers.md](../../03_Technical/standards/local-dev-servers.md). Current ports: [03_Technical/registry/ports.md](../../03_Technical/registry/ports.md).

- Every such project has a `devdock.json` at its root that declares its servers. It is the one place those servers are listed.
- Give each server a port from the free slot in the right range (front ends 3000–4299, Vite 5173–5199, APIs 5000–5099 with HTTPS 7000–7099, game servers 2567–2599, static sites and docs 8000–8099, tools 9000–9099). Never use a port below 1024 or 49152 and up.
- Before picking a port, check the registry; after picking one, add it there.
- Set the same port in the tool's own config so it holds outside DeveloperDock: Vite `server.port` plus `strictPort: true`; `angular.json` serve `port`; `Properties/launchSettings.json`; Node `Number(process.env.PORT || N)`.
- Write the number once in `devdock.json`: use `{port}` in `url`, `openUrl`, arguments and environment values.
- Bind servers to loopback (`127.0.0.1`), never `0.0.0.0`, unless the project needs LAN access and says why.
- Plain static sites use DeveloperDock's built-in server: `{devdock} --serve {projectFolder} --port {port}`.
- Readiness URLs must be HTTP(S), loopback, and on the service's own port.
