# Logbook favicons & PWA icon set

Generated from `favicons/icon.svg`. Drop this folder into your web root, link the icons + manifest from your HTML `<head>`, and you're done.

## What's in the box

| File | Size | Purpose |
|---|---|---|
| `icon.svg` | scalable | Modern browser favicon (preferred — sharp at any size, theme-tinted on retina) |
| `favicon-16.png` | 16×16 | Legacy browser tab |
| `favicon-32.png` | 32×32 | Legacy browser tab (retina) |
| `favicon-48.png` | 48×48 | Windows site tile, taskbar |
| `favicon-64.png` | 64×64 | High-DPI tab, dev tools |
| `favicon-96.png` | 96×96 | Android Chrome legacy |
| `apple-touch-icon.png` | 180×180 | iOS Safari "Add to Home Screen" |
| `apple-touch-icon-precomposed.png` | 180×180 | Same as above, for older iOS that doesn't re-mask |
| `icon-192.png` | 192×192 | Android PWA install (standard purpose) |
| `icon-256.png` | 256×256 | Windows tile, Chrome shortcut |
| `icon-384.png` | 384×384 | Android PWA install (larger) |
| `icon-512.png` | 512×512 | Android PWA splash + store listing |
| `icon-maskable-512.png` | 512×512 | Android PWA install (maskable purpose — has 80% safe area so the OS can crop to its preferred shape) |
| `icon-maskable.svg` | scalable | Source of the maskable PNG, in case you need to re-export with different padding |

## Wiring it into a page

Drop this into the `<head>` of every HTML file you serve:

```html
<link rel="icon" type="image/svg+xml" href="favicons/icon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="favicons/favicon-32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="favicons/favicon-16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="favicons/apple-touch-icon.png" />
<link rel="manifest" href="site.webmanifest" />
<meta name="theme-color" content="#1a1714" />
```

The Logbook HTML files already have these lines — this is documentation for any future page you add.

## site.webmanifest

The web app manifest at the repo root references the 192/256/384/512 icons plus the maskable 512. It also sets:

- `theme_color` = `#1a1714` (the dark warm "logbook" foreground)
- `background_color` = `#f6f3ec` (editorial cream — used for the PWA splash screen)
- `start_url` = `/Flight Tracker.html`
- `display: standalone` (PWA hides browser chrome when launched from home screen)

Adjust `start_url` / `scope` if you host Logbook on a subpath.

## Re-generating

Edit `favicons/icon.svg` (or `icon-maskable.svg` for the safe-area variant), then re-run the PNG export. The PNGs are deterministic — same SVG in, same PNGs out — so this only needs to happen when the logo changes.

## Color palette used

- Background: `#1a1714` (warm near-black)
- Wing glyph stroke + fill: `#f0b78a` (soft terracotta — a touch lighter than the editorial accent so it reads on the dark background)

If you want the favicon to match a different theme, swap those two values in `icon.svg` and `icon-maskable.svg` and re-export.
