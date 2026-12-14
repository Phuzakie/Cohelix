# Port registry

Every local dev server port in use under `C:\Development\Code`. Ranges and rules: [standards/local-dev-servers.md](../standards/local-dev-servers.md).

Last checked against the `devdock.json` files: 2026-12-14. Jellyboi Rush comes first in every range; the rest follow in order.

When you add or move a server, update its `devdock.json`, its tool config, and this table together.

| Port | Project | Service | Declared in |
|---|---|---|---|
| **Game servers 2567–2599** | | | |
| 2567 | Jellyboi Rush | Game server (Colyseus) | DeveloperDock bundled profile |
| **APIs 5000–5099 (HTTPS 7000–7099)** | | | |
| 5000 | Jellyboi Rush | Account API | DeveloperDock bundled profile |
| 5001 (https 7001) | TheGoodTimes | API | `Web\TheGoodTimes\devdock.json` |
| 5002 | Tsunami.Next | API | `Web\Tsunami.Next\devdock.json` |
| **Front ends 3000–4299** | | | |
| 4200 | Jellyboi Rush | Website (Angular) | DeveloperDock bundled profile |
| 4201 | Jellyboi Rush | Dashboard (Angular) | DeveloperDock bundled profile |
| 4202 | TheGoodTimes | Client (Angular) | `Web\TheGoodTimes\devdock.json` |
| 4203 | Tsunami.Next | Client (Angular) | `Web\Tsunami.Next\devdock.json` |
| **Vite 5173–5199** | | | |
| 5173 | Jellyboi Rush | Game client | DeveloperDock bundled profile |
| 5174 | Chroma3JS | Vite | `Web\Chroma3JS\devdock.json` |
| 5175 | TheCultists | Vite | `Steam\TheCultists\devdock.json` |
| **Static sites and docs 8000–8099** | | | |
| 8000 | Chromatica (wiki) | MkDocs | `Web\Static Sites\Chromatica\devdock.json` |
| 8080 | APLStudio.dev | Site | Static Sites |
| 8081 | CoolDadGames.com | Site | Static Sites |
| 8082 | FamilyDock | Site | `Web\FamilyDock\devdock.json` |
| 8083 | FateTheRealtor.com | Site | Static Sites |
| 8084 | *(reserved)* | Unity Version Control `plasticd` | not ours |
| 8085 | LaMonde.co | Site | Static Sites |
| 8086 | LaMondeLLC.com | Site | Static Sites |
| 8087 | LilyAndTheTwins.com | Site | Static Sites |
| 8088 | NetDev.co | Site | Static Sites |
| 8089 | OfficeQuest | Site | `Web\OfficeQuest\devdock.json` |
| 8090 | PhuckCancer.com | Site | Static Sites |
| 8091 | Tsunami | Site | Static Sites |
| 8092 | VillainousWhale.com | Site | Static Sites |
| 8093 | WowShane.com | Site | Static Sites |
| **Databases (defaults)** | | | |
| 5432 | Jellyboi Rush | PostgreSQL (prerequisite) | profile `prerequisitePorts` |

Next free: game 2568, API 5003, front end 4204, Vite 5176, static 8094, tools 9000.

Open items:
- Jellyboi Rush still uses the bundled profile in DeveloperDock instead of its own `devdock.json`.
- Unity\Chroma, Unity\Jellyboi Freefall, Windows\MediaVault2026 and Python\MusicLooper have no web server the scan detects, so they don't appear in DeveloperDock yet.
