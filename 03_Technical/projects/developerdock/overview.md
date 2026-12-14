# DeveloperDock

Project-specific notes. Reusable lessons from it live in `03_Technical/standards` and `03_Technical/patterns`; this file is only about the app itself. Last reviewed 2026-12-14 at commit `765d355`.

| | |
|---|---|
| Folder | `C:\Development\Code\Windows\DeveloperDock` |
| Repo | github.com/Phuzakie/DeveloperDock (private), branch `main` |
| Stack | C# / WPF, `net10.0-windows`, one package (`System.Management`) |
| Coding agent | Claude |
| Formerly | Local Dev Control (`LocalDevControlWidget`) |

## What it is

A game-launcher-style manager for local dev servers. Every project under the code folder is a tile in the **Library** (sections: Games, Apps & Utilities, Static Sites, Wikis). A project page lists its services with Start/Stop/Restart (one or all), browser links, logs, port boxes and how the project is published. **Running** shows everything up; **Ports** shows conflicts, recommended range changes and every port grouped by port, project or service type.

## Code map

| File | Job |
|---|---|
| `App.xaml.cs` | Entry: single-instance mutex, `--serve`, `--profile`, `--verify` |
| `MainWindow.xaml(.cs)` | All UI: library, project, running, ports, settings pages |
| `Core/Library.cs` | Scans, merges profiles and `devdock.json`, builds projects, ports, conflicts, sections. No UI |
| `Core/ProjectScanner.cs` | Detects servers from files (npm, .NET, Python, static builds); groups into projects |
| `Core/DevProfile.cs` | Loads and validates profiles and `devdock.json`; placeholder expansion |
| `Core/ServiceManager.cs` | Starts, probes, stops services; logs; job objects |
| `Core/ExternalServiceProcesses.cs` | Proves ownership before stopping servers started elsewhere |
| `Core/ProjectRunner.cs` | Start/Stop/Restart All in profile order |
| `Core/PortPlanner.cs`, `PortRanges.cs` | Conflict resolution and range advice |
| `Core/PortFileEditor.cs` | Writes a port into the file that sets it |
| `Core/Publishing.cs` | Reads how a project is published |
| `Core/StaticSiteServer.cs` | Built-in loopback file server |
| `Core/Settings.cs` | `%LOCALAPPDATA%\DeveloperDock\settings.json` |
| `profiles/` | Bundled profiles (Jellyboi Rush) and `icons/` |
| `tests/` | Console test runner linking `Core/*.cs`; `Check(cond, name)` style, no framework |

## Command line

| Command | Does |
|---|---|
| `DeveloperDock.exe` | Opens the app (one instance) |
| `--profile <file.json>` | Opens that project directly |
| `--serve <folder> --port <n>` | Headless static server; used as `{devdock}` in profiles |
| `--verify` | Scans a generated sample folder, walks every page, writes `verification\result.txt` and screenshots, exits. Never starts services |

## Build, test, publish

```powershell
dotnet build DeveloperDock.slnx -c Release -m:1
dotnet run --project tests/DeveloperDock.Tests.csproj -c Release            # only when asked or before a push
dotnet run --project DeveloperDock.csproj -c Release -- --verify            # only when asked or before a push
dotnet publish DeveloperDock.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o artifacts/publish
```

Keep the whole publish folder together (native DLLs and `profiles/`). Tests write fixtures to `artifacts/tests`.

## How discovery works

- Scans the code folder (Settings, default `C:\Development\Code`) up to eight levels, reading files only. Skips `node_modules`, hidden and `_`-prefixed folders, `bin`, `obj`, virtual envs, temp, `workbench`, `deployments`, and Unity's `Assets`, `Packages`, `Library`. Doesn't follow junctions or symlinks.
- Finds npm `dev`/`start`/`serve` scripts (incl. `dev:*` and inside `concurrently`) for Vite, Angular, Next, Nuxt, Astro, Wrangler, webpack, Parcel, `serve`, `http-server`; Node server files; ASP.NET Core (`Microsoft.NET.Sdk.Web`); Django, MkDocs, Flask, FastAPI; Godot and Unity web exports and plain `index.html` sites.
- Project = nearest folder with a `devdock.json`, else the git repo, else a solution/Godot/Unity project, else the app folder (climbing out of `client`/`server`).
- Tags: Game (three.js, Phaser, Colyseus…), Electron, Steam (`steamworks.js`, `steam_appid.txt`).
- Sections: Wikis (MkDocs-style docs), then folders named like "Static Sites", then games, then projects whose services only serve files are static sites; the rest are apps. Overridable per project.

## Profiles vs devdock.json

Both use the same format ([devdock-json.md](devdock-json.md)). Profiles live in DeveloperDock (`profiles/` or added in Settings) and need name, folder and icon. A `devdock.json` lives in the project root; those three are optional. A `devdock.json` is authoritative: servers the scan finds inside that folder are not listed again; they only supply the server kind for the declared service on the same port.

## Port model

- A **conflict** is two configurations on the same port. Something listening is only status ("In use by another program") and never creates or settles a conflict.
- Who keeps a contested port: profile/`devdock.json` port, then a port written in code, then a port typed in the app, else the first found.
- Auto-resolve (on by default) moves the others to the next free port and remembers it. Typed ports show teal; conflicts orange.
- **Use :N** applies a port in the app; **Write :N to file** writes it into the project (see `03_Technical/patterns/editing-config-files.md`), then clears the in-app override.
- How it makes a server use a port: rewrite/append `--port` (Vite adds `--strictPort`), `dotnet run -- --urls`, or `PORT` for Node/Flask/FastAPI servers that read it. A port hard-coded in source is shown but not moved.

## Publishing detection

Shows "Published:" per project from Wrangler config (Pages if it has an output dir, else Workers), `wrangler pages deploy --project-name` in scripts, deploy scripts in the root, `tools/` or `scripts/`, GitHub workflows (Cloudflare, GitHub Pages, Steam), `electron-builder`, and host files (`vercel.json`, `netlify.toml`, `firebase.json`, `fly.toml`, `Dockerfile`, `steam_appid.txt`). A `"publish"` array in a profile or `devdock.json` overrides it (e.g. Git-connected Pages projects).

## UI look

Dark navy theme: window `#141923`, sidebar `#0F131B`, cards `#1B2130`, text `#EDF1F7`, muted `#A0A8B8`, accent teal/mint `#84DEC6` on `#294C48`, focus `#9ED9CD`, warning orange `#F4B479`. Fonts: Anton (headers), Plus Jakarta Sans (UI), JetBrains Mono (ports), bundled with OFL licences. Icon generated from a prompt kept in `Assets/DeveloperDock-generation.txt`. When `01_Branding` defines shared tokens, this is a candidate to align.

## Known gaps (2026-12-14)

- The "Bundled profile uses its assigned ports" check in `tests/Program.cs` is commented out (2026-12-14): it expected the old Jellyboi ports. Re-enable it with 2567, 4200, 4201, 5000, 5173. The discovery tests use their own fixture ports and are unaffected.
- `devdock.json` is only read where the scan also detects a web server, so projects without one (Unity\Chroma, Windows\DeveloperDock itself, Windows\MediaVault2026, Python\MusicLooper) never appear.
- Jellyboi Rush uses the bundled profile instead of its own `devdock.json`.
- Prerequisite ports (databases) are checked only at startup.
