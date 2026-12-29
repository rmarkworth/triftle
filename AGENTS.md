# Website Rules — triftle Studios (`web/`)

Apply these rules for every new page or future change in `web/`:

## 1. Brand, Copy & Scope
- Write all public pages strictly in **English** (only `impressum.html` and `datenschutz.html` stay in German).
- Always spell **`triftle`** in lowercase (`triftle Studios`).
- Outrage platform status: **PC · Coming to Steam** only (no Steam Store link yet, do not mention Nintendo Switch).
- Preserve the existing visual design: Blender-rendered steampunk frames (`.steam-box`), scroll-driven gears & 2-part piston (`data-spin-scroll`, `data-piston-stroke`), and the Outrage ocean backdrop with rising pixel bubbles.

## 2. Favicons, Bookmarks & WhatsApp Share Meta (Required on Every Page)
- Include all icon links in `<head>` (adjusting relative paths as needed):
  - `favicon.ico` (`sizes="any"`)
  - `assets/icons/icon-48.png` (`48x48` PNG for Google Search)
  - `assets/icons/icon-192.png` (`192x192` PNG)
  - `assets/icons/apple-touch-icon.png` (`180x180` PNG for iOS/Safari bookmarks)
  - `site.webmanifest` and `<meta name="theme-color" ...>`
- For **WhatsApp / Social Sharing** (`og:image` & `twitter:image`):
  - **Never use `.webp`** for `og:image` (WhatsApp does not reliably preview WebP).
  - Always create and reference a **`1200×630` JPEG** (`< 300 KB`) under `assets/share/`, plus `og:image:type="image/jpeg"`, `og:image:width="1200"`, `og:image:height="630"`, `og:url`, and `og:site_name="triftle Studios"`.

## 3. Cross-Device, Accessibility & Browser Verification
- Keep `skip-link` (using `transform`, never `-9999px` off-screen) + `<main id="main" tabindex="-1">`, clear `:focus-visible` outlines, and `scroll-margin-top: 110px`.
- Ensure every interactive link/button outside running text has at least `44px` tap height on mobile, and keep `.top-space` non-sticky below `860px` so mobile navigation never overlaps content while scrolling.
- Prevent horizontal overflow at all widths (`320px`, `390px`, `768px`, `1024px`, `1440px`): keep `min-width: 0` on grid children and cap zoomed pixel sprites on mobile (`<= 560px`).
- Before finishing any page or layout change, run `C:\prj\_skills\taste-skill\scripts\consistency.mjs --quick --widths 1440,1024,768,390` (remove temporary `.taste-skill/` output folders before committing) and ensure **0 FAIL** for `off-viewport`, `collide`, `tap-size`, `contrast`, `text-contrast`, `skip-link`, `share-meta`, and `focus-ring`.
