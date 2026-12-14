# Platform Icon Specifications

Reference specs implemented by `scripts/export-icons.ps1` and `scripts/pack-icons.mjs`.

## 1. Steam (`steam`)
Per Steamworks Documentation (*Store Presence -> Graphical Assets -> Community and Client Icons*):
- **Full-bleed opaque square** (Steam replaces alpha with black when generating derived assets).
- `steam/icons/community-icon-184.jpg` - `184x184` JPEG (95% quality) for Steam Client library list, Steam Deck, chat, and notifications.
- `steam/icons/shortcut-icon-256.png` - `256x256` PNG for desktop shortcuts.
- `steam/icons/shortcut-icon-512.png` - `512x512` PNG for desktop shortcuts and Linux client icon.
- `steam/icons/master-1024.png` - `1024x1024` lossless PNG master archive.
- `steam/icons/client-icon.ico` - Multi-resolution Windows `.ico` (`16, 24, 32, 48, 64, 128, 256` px).
- `steam/icons/client-icon.icns` - macOS `.icns` (`16, 32, 64, 128, 256, 512, 1024` px).

## 2. Web (`web`)
Apple-style continuous superellipse squircle (`|x/a|^3.8 + |y/b|^3.8 <= 1`, 4x4 supersampled anti-aliasing, subtle inner glass rim on `>= 48px`) with transparent outer corners (`alpha = 0`):
- `<webOut>/icons/icon-{16,32,48,64,128,180,192,256,512,1024}.png`
- `<webOut>/apple-touch-icon.png` (`180x180`, opaque full-bleed PNG so iOS never renders black corners)
- `<webOut>/favicon.ico` (multi-res `16, 32, 48` px packed from the rounded transparent PNGs)
- `<webOut>/site.webmanifest` (PWA manifest referencing `192`, `512`, and `1024`)

## 3. iOS (`ios`)
Per Apple Human Interface Guidelines & App Store Connect requirements:
- **Strictly opaque full-bleed square (no alpha channel / no transparency)** because iOS applies the system squircle mask automatically and rejects transparent App Store icons.
- `ios/AppIcon.appiconset/icon-1024.png` (`1024x1024` App Store & Xcode 14+ universal single-size icon).
- Complete legacy/multi-size PNGs: `20, 29, 40, 58, 60, 76, 80, 87, 120, 152, 167, 180` px.
- `ios/AppIcon.appiconset/Contents.json` ready to drop into an Xcode `.xcassets` catalog.

## 4. Android (`android`)
Per Google Play Console & Android Launcher guidelines:
- `android/play-store-512.png` (`512x512` opaque PNG for Google Play Console; Play applies rounded corners automatically).
- `android/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png` (`48, 72, 96, 144, 192` px, squircle transparent).
- `android/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher_round.png` (`48, 72, 96, 144, 192` px, circular transparent).
- `android/res/mipmap-xxxhdpi/ic_launcher_foreground.png` (`432x432` adaptive foreground layer, transparent; uses `-ForegroundPath` when supplied)
- `android/res/mipmap-xxxhdpi/ic_launcher_background.png` (`432x432` adaptive background layer, opaque; exported when `-BackgroundPath` is supplied)
- `android/res/mipmap-xxxhdpi/ic_launcher_monochrome.png` (`432x432` adaptive monochrome layer, transparent; exported when `-MonochromePath` is supplied)

## 5. Desktop / Electron (`desktop`)
Matches `electron-builder` and Windows/macOS/Linux conventions with Apple-style continuous squircle rounded corners (`|x/a|^3.8 + |y/b|^3.8 <= 1`, transparent outer corners `alpha = 0`, subtle inner glass rim on `>= 48px`):
- `build/icon.ico` (Windows multi-res `16, 24, 32, 48, 64, 128, 256` px).
- `build/icon.icns` (macOS `16, 32, 64, 128, 256, 512, 1024` px).
- `build/icon.png` (Linux `512x512` PNG).
