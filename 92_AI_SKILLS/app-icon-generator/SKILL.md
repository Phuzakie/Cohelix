---
name: app-icon-generator
description: Generate production-ready app icons for any project or folder path using Nano Banana and export platform-specific icon sets (Steam, Web with Apple-style rounded transparent corners, iOS, Android, and Desktop/Electron). Use whenever the user asks to generate, create, or export app icons, favicons, Steam icons, iOS/Android icons, or desktop icons.
metadata:
  owner: antigravity
---

# App Icon Generator

Generate a cohesive, high-contrast 1:1 master app icon with Nano Banana (`image-generator` subagent) and export standards-compliant icon packages for the user's chosen platforms into any project or folder path.

## Workflow

### Step 1: Scan for Existing Icons & Ask Which Icon Sets to Generate

Before asking questions, do a quick scan of the target folder for any existing brand logos or icons (`logo*.png`, `logo*.svg`, `icon*.png`, `icon*.svg`, `favicon.*`, `apple-touch-icon.png`, `assets/img/*`, `Assets/*.ico`). If found, visually inspect the best candidate with `read_file` so you know whether the project already has an established visual mark (for example, a site logo or existing app icon).

If the user has not already specified both the target platforms and output location, call `ask_question` with multi-select enabled (`is_multi_select: true`) to ask which icon sets to generate:

- **Web** (Apple-style squircle rounded corners, transparent background, 16px to 1024px PNGs, `favicon.ico`, `apple-touch-icon.png`, `site.webmanifest`)
- **Desktop / Electron** (Apple-style squircle rounded corners, transparent background: `build/icon.ico`, `build/icon.icns`, `build/icon.png`)
- **iOS** (Opaque full-bleed `AppIcon.appiconset` with 1024px master, all Xcode sizes, and `Contents.json`; iOS applies its own squircle mask)
- **Android** (Opaque 512px Play Store icon, `mipmap-*` `ic_launcher.png` squircle + `ic_launcher_round.png` circle, and 432px adaptive foreground layer for OS masking)
- **Steam** (Opaque full-bleed 184x184 Community JPG, 256/512 Shortcut PNGs, multi-res `.ico`, `.icns`)

Also confirm:
1. **Target folder path:** Default to the active workspace root, or use any custom folder path the user provides.
2. **Source artwork:**
   - If an existing icon or brand logo was detected in the project, offer three clear choices:
     - **Keep and elevate existing icon/logo** (Recommended when a real brand mark exists: pass the existing image as a reference to Nano Banana to create a crisp 1024x1024 master that preserves the exact mark/motif, or re-export it directly if it is already high-resolution)
     - **Re-export existing icon directly** (skip image generation and export the existing file into the selected platform sets)
     - **Generate brand-new artwork from scratch** (replace a placeholder icon with fresh artwork)
   - If no existing icon/logo is found, ask whether to generate fresh master artwork with Nano Banana (default) or export from a user-supplied image path.

### Step 2: Inspect the Project for Visual Identity (When Generating or Elevating Art)

Before writing the image brief, check `01_Branding/` and `02_Icons/` in the framework (`C:\Development\Framework\`) for shared brand guidelines, and spend 1-2 quick file reads inspecting the target project (`README.md`, `package.json`, main CSS/XAML/theme files, and any existing logo/icon files) so the generated icon matches the project's actual title, palette, mood, and iconography.

If an existing brand icon/logo is being preserved or elevated, explicitly describe its exact motif, colors, and silhouette in the `image-generator` brief (and pass the existing image path as a reference) so the new 1024x1024 master stays unmistakably faithful to the existing brand identity.

If the target is an empty folder or standalone path with no project files, ask the user for a brief 1-2 sentence description of the app/game and desired style/colors.

### Step 3: Generate the Master 1:1 Icon with Nano Banana

Invoke the `image-generator` subagent with a clear, high-contrast brief tailored to the project:
- **Canvas:** Single high-resolution 1:1 square (`1024x1024` or higher), full-bleed edge-to-edge background.
- **No baked corners or frames:** Explicitly instruct NO pre-rounded corners, NO outer border/frame, NO external drop shadow, and NO text/letters/watermarks.
- **Safe margin:** Keep the primary focal silhouette centered with ~15% breathing room from all four edges so nothing is clipped by Apple squircle or Android circular masks.
- **Readability:** Strong silhouette and contrast so it reads clearly at both `1024x1024` and `16x16` / `32x32`.

Inspect the generated image with `read_file` to verify quality, framing, and safe margins before exporting.

### Step 4: Export Platform Icon Sets

Run the bundled scripts from this skill's `scripts/` directory against the master image path, target root folder, and selected platforms (`steam`, `web`, `ios`, `android`, `desktop`).

1. **Resize, mask, and export PNG/JPG assets (PowerShell on Windows):**
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Development\Framework\92_AI_SKILLS\app-icon-generator\scripts\export-icons.ps1" `
     -SourcePath "<master-image-path>" `
     -OutputRoot "<target-folder-path>" `
     -Targets "steam,web"
   ```
   Optional flags:
   - `-WebOutDir "<relative-or-abs-dir>"` (defaults to `public` if a web project is detected or `public` exists, otherwise `icons/web`)
   - `-StagingDir "<temp-staging-dir>"` (defaults to `<OutputRoot>\workbench\icon-staging` when inside a workspace, or system temp)

2. **Pack binary `.ico`, `.icns`, `Contents.json`, and `site.webmanifest` (Node.js):**
   ```powershell
   node "C:\Development\Framework\92_AI_SKILLS\app-icon-generator\scripts\pack-icons.mjs" `
     --output-root "<target-folder-path>" `
     --targets "steam,web" `
     --app-name "<App Name>" `
     --theme-color "#0c070a"
   ```
   Pass `--web-out-dir` and `--staging-dir` with the same values if customized above.

See [platform-specs.md](./references/platform-specs.md) for the full breakdown of every file, dimension, and platform rule.

### Step 5: Wire Into Project Files (When Applicable)

Only modify project config files if they exist in `<target-folder-path>` and the matching platform was selected:
- **Web (`index.html`):** Add `<link rel="icon" href="./favicon.ico" sizes="any" />`, PNG favicon links (`16x16`, `32x32`, `48x48`, `192x192`), `<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />`, `<link rel="manifest" href="./site.webmanifest" />`, and `<meta name="theme-color" ... />`.
- **Electron (`electron-builder.yml`):** Wire `win.icon: build/icon.ico`, `mac.icon: build/icon.icns`, and `linux.icon: build/icon.png`.

### Step 6: Verify Outputs

1. Visually inspect at least one exported rounded/transparent icon (e.g. `icon-512.png`) and one small icon (e.g. `community-icon-184.jpg` or `icon-48.png`) with `read_file`.
2. Confirm transparent corners (`alpha = 0` at `(0,0)`) on Web, Desktop, and Android masked PNGs, and confirm opaque corners (`alpha = 255` at `(0,0)`) on iOS, Steam, and Android Play Store assets.
3. If `index.html` was updated in a Vite/web project, run the project's build command to confirm clean bundling.
