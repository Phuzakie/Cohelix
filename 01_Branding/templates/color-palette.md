# <Project Name> Color Palette

Complete color specification for `<project>`. All tokens map directly to the CSS variables used in the codebase.

## Dark Theme (Primary)

| Token | Name | HEX | RGB | OKLCH | WCAG / Usage |
|---|---|---|---|---|---|
| `--bg-primary` | Canvas Dark | `#000000` | `0, 0, 0` | `oklch(0% 0 0)` | Page background |
| `--surface` | Elevated Surface | `#111111` | `17, 17, 17` | `oklch(17.8% 0 0)` | Cards, panels |
| `--text-primary` | Primary Ink | `#F5F5F5` | `245, 245, 245` | `oklch(97% 0 0)` | Headings and body (AAA on dark) |
| `--accent` | Primary Accent | `#FFFFFF` | `255, 255, 255` | `oklch(100% 0 0)` | CTAs, active highlights |

## Light Theme

| Token | Name | HEX | RGB | OKLCH | WCAG / Usage |
|---|---|---|---|---|---|
| `--bg-light` | Canvas Light | `#FFFFFF` | `255, 255, 255` | `oklch(100% 0 0)` | Light surfaces, print |
| `--text-light` | Dark Ink | `#111111` | `17, 17, 17` | `oklch(17.8% 0 0)` | Body copy on light (AAA) |

## Brand & Semantic Accents

| Token | Name | HEX | RGB | OKLCH | Role |
|---|---|---|---|---|---|
| `--accent-secondary` | Secondary Accent | `#000000` | `0, 0, 0` | `oklch(0% 0 0)` | Badges, secondary states |

## CSS Variables

```css
:root {
  --bg-primary: #000000;
  --surface: #111111;
  --text-primary: #F5F5F5;
  --accent: #FFFFFF;
}
```
