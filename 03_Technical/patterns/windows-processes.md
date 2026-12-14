# Running and stopping child processes on Windows

Reusable techniques proven in DeveloperDock (`Core/ServiceManager.cs`, `Core/ProcessJob.cs`, `Core/ExternalServiceProcesses.cs`). Use them in any tool that launches dev servers, builds or other long-running children.

## Launch without a shell

- `ProcessStartInfo` with `UseShellExecute = false`, `CreateNoWindow = true`, and each argument added to `ArgumentList`. Nothing is re-parsed by a shell, so paths with spaces and quotes are safe.
- When shell syntax is genuinely needed (npm scripts, `.bat`), run `cmd.exe /c` explicitly. To keep an npm script's own quoting intact, put the command in an environment variable and run `cmd.exe /c %VAR%`: cmd expands it before parsing.
- npm-style binaries (`vite`, `ng`, `next`) resolve from `node_modules/.bin` up the folder tree; add those folders to `PATH` when running them directly.
- Redirect stdout and stderr to per-run log files (`<id>-yyyyMMdd-HHmmss-fff.log` and `.error.log`) with `FileShare.ReadWrite` so a viewer can tail them.
- Set `NG_CLI_ANALYTICS=false` for Angular so `ng serve` never stops to ask a question.

## Kill the whole tree when the parent dies: job objects

A dev server is usually a tree (`cmd` → `node` → workers). `Process.Kill(entireProcessTree: true)` misses children if the launcher crashes. Instead, put each child in a Windows job object with `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` (`0x2000`, via `SetInformationJobObject` class 9, `JOBOBJECT_EXTENDED_LIMIT_INFORMATION`).

- Disposing the job handle kills every process in it. If the launcher crashes, Windows closes the handle and the tree dies too.
- If assigning to the job fails, kill the process tree immediately and report it: an untracked child is a leak.

## Only stop what you can prove is yours

A port that is already listening may belong to something the user started by hand. Before stopping a process you did not launch, require all of:

1. The listener's process (or an ancestor, walking parent IDs while each parent is older than its child) has the configured executable name.
2. Its full argument list, split with `CommandLineToArgvW`, matches the configured arguments one for one.
3. At least one argument is an absolute path inside the project folder. Relative commands alone can't prove ownership.
4. The process start time is rechecked just before stopping (PIDs get reused).
5. The user confirms.

Otherwise leave it running and say why. Never stop a process that holds a port because "it's in the way".

## Checking a port and readiness

- Dev servers bind either `127.0.0.1` or `::1`. Windows takes about two seconds to give up on a loopback address nothing listens on, which is longer than a sensible probe timeout. Connect to both at once and use the first that answers.
- Use `localhost` in URLs you open in a browser, since it reaches either.
- Ready means the readiness URL returns the expected 2xx status. Auto-detected servers count any HTTP response as ready (their root may redirect or 404).
- Before starting, refuse when the port is already taken by something unhealthy rather than starting a second copy.
- Poll every 500 ms until ready, the process exits (point the user at the logs), or the startup timeout passes (default 180 s, max 1800 s).
