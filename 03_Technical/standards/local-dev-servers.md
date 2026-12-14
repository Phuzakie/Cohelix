# Local dev servers and ports

Status: agreed 2026-12-13. Rule summary: [91_AI_INSTRUCTIONS/domains/local-dev-servers.md](../../91_AI_INSTRUCTIONS/domains/local-dev-servers.md). Live assignments: [registry/ports.md](../registry/ports.md). Tool that enforces it: [DeveloperDock](../projects/developerdock/overview.md).

## Why

Every Angular app wants 4200 and every Vite app wants 5173. With a dozen projects, defaults collide and ports kept only in one PC's settings drift. So each project declares its servers and ports in its own repo, and ports come from fixed ranges.

## The standard

1. **`devdock.json` at the project root** declares each server: id, name, port, readiness URL and command. It travels with the repo. Format: [devdock-json.md](../projects/developerdock/devdock-json.md).
2. **The same port in the tool's own config**, so `npm run dev` outside DeveloperDock lands on the same port.
3. **Loopback only.** Bind `127.0.0.1` (or `localhost`); never expose a dev server on the LAN by default.
4. **Ranges** below. A new server takes the next free port in its range and is added to the registry.

## Port ranges

| Kind | Range | Defaults inside it |
|---|---|---|
| Web front ends (Angular, Next, Nuxt, Astro, CRA, Parcel, webpack) | 3000–4299 | Next 3000, Angular 4200 |
| Vite dev servers | 5173–5199 | Vite 5173 |
| APIs and back ends (ASP.NET, Express, Flask, FastAPI) | 5000–5099; HTTPS 7000–7099 | ASP.NET 5000 |
| Game servers (Colyseus, WebSocket) | 2567–2599 | Colyseus 2567 |
| Static sites and docs (static, MkDocs, Unity WebGL, Godot web) | 8000–8099 | MkDocs / `http.server` 8000, 8080 |
| Databases and caches | keep the default; +1 for a second copy | SQL Server 1433, MySQL 3306, Postgres 5432, Redis 6379, MongoDB 27017 |
| Tools and dashboards | 9000–9099 | Storybook 6006 is a common exception |

Never use ports below 1024 (need admin) or 49152–65535 (Windows' dynamic range; Hyper-V and WSL reserve chunks of it). Port 8084 is taken by Unity Version Control (`plasticd`).

A plain Node server is ambiguous: one that sends files or HTML (`express.static`, `sendFile`, `index.html`) counts as a front end; one built on Express, Fastify, Hono or Koa that serves no files counts as an API.

## Setting the port in each tool

| Tool | Where | Shape |
|---|---|---|
| Vite | `vite.config.*` | `server: { port: 5174, strictPort: true, host: '127.0.0.1' }` |
| Angular | `angular.json` → project → `architect.serve.options` | `"port": 4202` |
| ASP.NET Core | `Properties/launchSettings.json` | `"applicationUrl": "http://localhost:5001;https://localhost:7001"` |
| Node server | entry file | `const port = Number(process.env.PORT \|\| 5000);` (`??` also works) |
| Flask / FastAPI | entry file | read `os.environ.get("PORT", 5000)` |
| MkDocs | `mkdocs.yml` | `dev_addr: 127.0.0.1:8000` |
| npm scripts | `package.json` | `vite --port 5174 --strictPort`, `ng serve --port 4202` |

Keep those exact shapes: DeveloperDock reads them with patterns like `PORT || N`, `.listen(N)` and `port: N`, and can write a new port back into them.

## Example `devdock.json`

Static site:

```json
{
  "services": [
    {
      "id": "site", "name": "Site", "port": 8082,
      "url": "http://127.0.0.1:{port}/",
      "command": { "executable": "{devdock}", "arguments": ["--serve", "{projectFolder}", "--port", "{port}"] }
    }
  ]
}
```

Vite app run through npm:

```json
{
  "name": "TheCultists",
  "services": [
    {
      "id": "web", "name": "Vite dev server", "port": 5175,
      "url": "http://localhost:{port}/",
      "command": { "executable": "cmd.exe", "arguments": ["/c", "npm", "run", "dev"] }
    }
  ]
}
```
