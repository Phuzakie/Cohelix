# Brand Book PDF Standard

Full Brand Book projects include a designed, print-ready PDF at `C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\00_Brand_Guide\<project>-brand-guide.pdf` alongside `brand-guide.md` and `color-palette.md`.

## Recommended 7-page structure

1. **Cover & Manifesto:** Brand mark, positioning statement, origin story, and core values.
2. **Audience & Trust Principles:** Target personas, emotional framing, and brand promises.
3. **Voice & Situational Tone Matrix:** Situational tone table (6 common scenarios, emotional register, example copy) plus "We Sound Like / Never Sound Like".
4. **Vocabulary & Channel Guardrails:** Preferred vs banned words, messaging rules, and channel-specific constraints.
5. **Color System:** Dark/light/accent swatches with HEX, RGB, OKLCH (or CMYK), WCAG contrast notes, and usage rules.
6. **Typography & Art Direction:** Font families, type scale hierarchy, photography/illustration mood, and composition rules.
7. **Logo Suite, Avatars & Governance:** Modular lockups, watermarks, 1024x1024 crop-safe avatars, OG/social cards, plus Always Do / Never Do.

## Generating the PDF with Edge Headless

Author a self-contained HTML file in `<project>/_workbench/brand-guide-pdf.html` using exact CSS print rules:

```css
@page {
  size: letter;
  margin: 0;
}

* {
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
  box-sizing: border-box;
}

.page {
  width: 8.5in;
  height: 11in;
  page-break-after: always;
  break-after: page;
  overflow: hidden;
  position: relative;
}
```

Render on Windows with Microsoft Edge (`msedge.exe`):

```powershell
$tmpProfile = Join-Path $env:TEMP ("edge-pdf-" + [guid]::NewGuid().ToString("N"))
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" `
  --headless=new `
  --disable-gpu `
  --no-sandbox `
  --user-data-dir="$tmpProfile" `
  --print-to-pdf="C:\Users\andre\OneDrive\Documents\Projects\<ProjectName>\00_Brand_Guide\<project>-brand-guide.pdf" `
  --print-to-pdf-no-header `
  "file:///C:/path/to/<CodeRepo>/_workbench/brand-guide-pdf.html"
Remove-Item -Recurse -Force $tmpProfile
```

Use `--user-data-dir` pointing to a fresh temp folder so headless Edge never collides with a running desktop browser session, and clean up the temp profile afterward.

## Mandatory verification and cleanup

- **Inspect every page:** Open the rendered PDF with `read_file` and visually check every page for exact page count, loaded webfonts, crisp embedded SVGs/PNGs, zero text clipping, and zero overflow onto extra blank pages.
- **Check `object-fit` on preview cards:** Landscape cards (such as 1200x630 OG images) inside constrained frames should use `object-fit: contain` on a matching background so titles and edges never crop.
- **Clean up scratch HTML:** Once the PDF is verified, delete the temporary HTML and helper files from `<project>/_workbench/`.
