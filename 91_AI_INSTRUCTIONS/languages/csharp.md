---
id: csharp
title: C# and .NET
scope: glob
globs: ["**/*.cs", "**/*.csproj", "**/*.xaml"]
agents: all
owner: claude
version: 1
---

# C# and .NET

Source: conventions in DeveloperDock (net10.0-windows, WPF), 2026-12. Background: [03_Technical/patterns/windows-processes.md](../../03_Technical/patterns/windows-processes.md).

- Target the current .NET (`net10.0`, `net10.0-windows` for WPF). Turn on `<Nullable>enable</Nullable>` and `<ImplicitUsings>enable</ImplicitUsings>`.
- A `.csproj` at the project root adds `<DefaultItemExcludes>$(DefaultItemExcludes);_workbench\**;_artifacts\**;_deployments\**</DefaultItemExcludes>`. *Why: SDK projects compile every `.cs` under their folder.* A nested test project needs `<Compile Remove="tests/**/*.cs"/>` in the main project.
- Keep logic UI-free in `Core/` so a console test project can link it (`<Compile Include="../Core/*.cs" .../>`).
- Catch specific exceptions with filters (`catch (Exception e) when (e is IOException or JsonException)`), never bare `catch` to hide errors.
- Save settings atomically: write `file.tmp`, then `File.Move(tmp, file, overwrite: true)`.
- Start processes with `ProcessStartInfo.ArgumentList`, one argument per entry, `UseShellExecute = false`. Use `cmd.exe /c` or `powershell.exe` only on purpose.
- Prefer records for data, `internal sealed` classes, file-scoped namespaces, collection expressions (`[]`).
- Put an XML `<summary>` on every type and non-obvious member, written as plain sentences that say *why*.
- Build: `dotnet build <solution> -c Release -m:1`. Publish output goes to `_deployments/` or `_artifacts/publish`, never `bin/` checked in.
