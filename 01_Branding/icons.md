# Icons

**Owner:** Antigravity (`01_Branding/` lane)

Shared icon guidelines, master artwork specs, and platform export conventions. (Merged from the former `02_Icons/` folder on 2026-12-14.)

## Canonical icon workflow

Use `92_AI_SKILLS/app-icon-generator/SKILL.md` (`owner: antigravity`) to generate master 1:1 icons with Nano Banana (`image-generator` subagent) and export platform sets for Steam, Web, iOS, Android, and Desktop/Electron.

## Layered icon standard (FG + BG + Mono)

Store canonical icon art as independent, composable layers under `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\01_Assets\icons\layers\` so every platform shape and theme can be exported on demand without baked borders or double-framed avatars:

- `fg-dark.{svg,png}` (`1024x1024`, transparent background): Dark-theme foreground mark centered inside the 66% (`~676px`) Android adaptive safe circle.
- `fg-light.{svg,png}` (`1024x1024`, transparent background): Light-theme foreground mark sized identically inside the 66% safe circle.
- `fg-mono.{svg,png}` (`1024x1024`, transparent background): Single-color monochrome silhouette for Android themed icons and stamps.
- `bg-dark.{svg,png}` and `bg-light.{svg,png}` (`1024x1024`, opaque full-bleed square): Edge-to-edge canvas backgrounds with no rounded corners or borders.

## Export on demand

- **Circular avatars (`avatar-dark-1024.png`, `avatar-light-1024.png`):** Composite `bg-dark` + `fg-dark` and `bg-light` + `fg-light` directly. Never nest a rounded squircle tile inside a circular avatar.
- **Full-bleed master (`master-icon-1024.png`):** Composite `bg-dark` + `fg-dark` (`1024x1024` opaque) for iOS, Play Store, Steam, or squircle masking.
- **Platform packages:** Pass `-ForegroundPath`, `-BackgroundPath`, and `-MonochromePath` (or `-SourcePath` for legacy full-bleed art) to `92_AI_SKILLS/app-icon-generator/scripts/export-icons.ps1`.

## Where icons live in a project

- **Canonical master and references:** `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\01_Assets\icons\` (named to match the Development folder).
- **Runtime exports:** Exported into the code project's runtime paths (for example `client/public/` or `public/` for web, `build/` for Electron, or Steam asset folders) via `app-icon-generator`.
- **Temporary staging:** `app-icon-generator` scripts stage intermediate files under `<CodeRepo>\_workbench\icon-staging\` (git-ignored) and delete them when done.
