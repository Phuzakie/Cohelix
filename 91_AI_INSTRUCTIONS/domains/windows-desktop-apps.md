---
id: windows-desktop-apps
title: Windows desktop apps (WPF)
scope: glob
globs: ["**/*.xaml", "**/App.xaml.cs", "**/MainWindow.xaml.cs"]
agents: all
owner: claude
version: 1
---

# Windows desktop apps (WPF)

Source: DeveloperDock UI and app shell, 2026-12. Branding (colours, fonts, icons) belongs to `01_Branding` and `04_Design`; follow those where they exist.

- Labels on buttons, chips and tabs use Title Case ("Start All", "Fix Conflicts Now"). Body text and tooltips use sentence case.
- Dark themes theme everything, including scrollbars and tooltips; no stock light controls left over.
- Cap page content width (DeveloperDock uses 1440 px) so wide windows don't stretch rows.
- Bundle fonts as resources and ship their OFL licence text beside the exe.
- Allow one instance with a named mutex (`Local\<AppName>`); tell the user to use the open window instead.
- Remember window size, position, maximised state and the last open page.
- Keep settings and logs in `%LOCALAPPDATA%\<AppName>`. When an app is renamed, copy the old folder's settings over once on first run.
- Offer a `--verify` mode that drives every page on sample data, writes `verification\result.txt` and screenshots, and never starts real work. Run it only when asked or before a push.
- Show errors in plain words and say what to do next ("Missing server/.env. Install project dependencies first.").
