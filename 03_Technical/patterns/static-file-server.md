# Serving static web builds locally

From DeveloperDock's built-in server (`Core/StaticSiteServer.cs`, run as `DeveloperDock.exe --serve <folder> --port <n>`). Use these headers and checks in any local server for game exports and static sites.

## Headers that builds need

| Header | Value | Why |
|---|---|---|
| `Cross-Origin-Opener-Policy` | `same-origin` | Godot threaded web exports need cross-origin isolation for `SharedArrayBuffer` |
| `Cross-Origin-Embedder-Policy` | `require-corp` | Same |
| `Content-Encoding` | `br` or `gzip` for `.br` / `.gz` files | Unity WebGL ships pre-compressed files; the content type comes from the extension before `.br`/`.gz` |
| `Cache-Control` | `no-store` | Always see the latest build |
| `Content-Type` | by extension; `.wasm` → `application/wasm`, `.pck`/`.data` → `application/octet-stream` | Browsers refuse streaming wasm with the wrong type |

## Safety

- Listen on loopback only (`IPAddress.Loopback`).
- Resolve the request path inside the root with `Path.GetFullPath` and refuse anything that lands outside it, or contains a NUL. A folder request serves its `index.html`.
- Accept only `GET` and `HEAD`; answer 405 otherwise, 404 for missing files.
- Run it as a child process of the launcher so it is tracked and stopped like any other service.

## Where Cloudflare differs

Cloudflare Pages sets its own headers. For a Godot export that needs isolation in production, add a `_headers` file with the two cross-origin headers.
