<p align="center"><img src="icons/icon-512.png" width="128" height="128" alt="ASCII Wallpaper Studio logo: the 94 printable ASCII characters, densest in the middle, with one lit row ending in an amber cursor"></p>

# ASCII Wallpaper Studio – free live wallpaper maker

[![Live site](https://img.shields.io/badge/try%20it-live-white?style=flat-square)](https://sanjaysureshv.github.io/ascii-wallpaper-studio/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)
![No build step](https://img.shields.io/badge/build-none-lightgrey?style=flat-square)
![No login](https://img.shields.io/badge/login-not%20needed-success?style=flat-square)

Turn any photo into an **animated, interactive ASCII art or halftone wallpaper**, right in your
browser. Drop an image, pick a preset, play with the cursor trail and click waves, then download
it as a **live `.html` wallpaper** (for Lively Wallpaper, Wallpaper Engine or Plash) or a
**PNG up to 4K**. Free, open source, no login, no upload: everything runs on your device.

### ▶ [Open the studio](https://sanjaysureshv.github.io/ascii-wallpaper-studio/)

[![Demo: presets, ink trail, glow cursor, halftone, Liquid Metal download button and themes (52 s)](docs/preview.png)](https://sanjaysureshv.github.io/ascii-wallpaper-studio/)

https://github.com/user-attachments/assets/826938e9-bee0-4ef1-b3e5-eb33474e9487

*52-second demo: presets, ink trail, glow cursor, halftone, Liquid Metal download button and themes ([docs/demo.mp4](docs/demo.mp4)).*

## Features

- **ASCII, halftone and dither** modes: mono or sans glyphs, 7 character ramps or your own,
  dots, Bayer 8×8 and Riemersma dither
- **11 one-click presets**, from Black Hole and Asciify Dropzone to Optical Wave and Ember Horizon
- **Interactive**: an ink **trail** or a **glow** follows the cursor, clicks send a liquid wave or
  a shockwave, optional physics (repel, pull, swirl)
- **Animated scenes**: halo, contour, topographic, caustics, ember horizon, with a beat (BPM)
- **Color**: photo, vivid, mono ink or duotone, 5 palettes, contrast, gamma, auto levels
- **Export**: one self-contained live `.html` wallpaper, or PNG at your screen size, FHD, QHD,
  4K, ultrawide or phone size; settings travel in a share link
- Two studio looks (**Grain** and **Glass**), click sounds, and a Liquid Metal download button

## Install it as a PC app

The studio installs like a normal app, with its own window, Start menu entry and taskbar icon.
Once installed it also **works offline**.

1. Open the [studio](https://sanjaysureshv.github.io/ascii-wallpaper-studio/) in **Chrome** or **Edge**.
2. Click the **Install** icon at the right of the address bar (a monitor with a down arrow), or
   open the browser menu and choose **Cast, save and share → Install page as app** (Chrome) or
   **Apps → Install this site as an app** (Edge).
3. Open it from the Start menu or pin it to the taskbar. To remove it, right-click it in the
   Start menu and choose **Uninstall**.

Once installed, you can also right-click any photo in File Explorer and choose
**Open with → ASCII Wallpaper Studio**. Updates arrive by themselves the next time you open it
online. On a Mac, Chrome and Edge install it the same way; in Safari use **File → Add to Dock**.

## Set it as your desktop wallpaper

1. In the studio, click **Live wallpaper (.html)** to download your wallpaper.
2. **Windows:** install [Lively Wallpaper](https://www.rocksdanister.com/lively/) (free, also in
   the Microsoft Store), click **+ Add Wallpaper**, choose the `.html` file and click it to apply.
   For the cursor effects, turn on *Settings → Wallpaper → Wallpaper input → Mouse*.
   **Wallpaper Engine** (Steam) works too: create a *Web* wallpaper from the file.
3. **macOS:** add the `.html` file as a website in [Plash](https://sindresorhus.com/plash) (free).
4. Prefer a still image? Click **Save PNG** and set it as your wallpaper the usual way.

The downloaded file works offline and doesn't need the studio afterwards.

## Run it locally

There is no build step. On Windows, double-click **`Start Studio.bat`**: it starts a local
server and opens the studio in your browser (close its window to stop it). Or run:

```sh
python serve.py --open
# the studio is at http://localhost:5173
```

Opening `index.html` directly does not work (ES modules don't load from `file://`).
`serve.py` turns browser caching off and live-reloads: when you save any project file, open
pages update by themselves (CSS swaps in place; anything else reloads the page, keeping your
settings, though an uploaded photo goes back to the default one). Any other
static server works too (`npx serve`, VS Code Live Server…), but may need Ctrl+Shift+R
after changes.
To deploy, push the folder as is to GitHub Pages or Cloudflare Pages.

## What works in this slice

| Area | Features |
| --- | --- |
| Input | Preview doubles as a photo dropzone (PNG, JPG, WebP, iPhone HEIC): a ring of light characters lifts and chases while you drag, and the photo develops in a circle from where you drop it. Also file picker, paste, sample scene |
| Preview | Toggle live ASCII output (with Save PNG) or the sharp Original photo |
| Presets | One click: Black Hole, Asciify Dropzone, and the nine Asciify templates (below) |
| Modes | ASCII (mono or sans, 7 ramps + custom text), halftone dots, Bayer 8×8 dither (square or tick marks), Riemersma dither |
| Scenes | Halo, contour, topographic, caustics, ember horizon, still gradient, blended with your photo (screen / multiply / replace), with speed, scale and an optional beat (BPM) |
| Click | Liquid-glass wave that bends the picture, or a seismic shockwave ring |
| Geometry | Cell size, dot gap, 3D depth (brightness-driven parallax) |
| Tone & color | Contrast, brightness, gamma, saturation, auto levels, invert; photo colors, vivid photo colors, mono ink, duotone; 5 brand palettes |
| Interactivity | Static mode (draws once, 0% CPU) or live: repel / attract / swirl, radius, force; ambient wave or orbit |
| Export | Self-contained live `.html` wallpaper; PNG at your screen size, FHD, QHD, 4K, ultrawide or phone; fullscreen mode (`F`) |
| Sharing | Settings live in the URL hash, so "Copy share link" reproduces a look (the image is not included) |

**WYSIWYG sizing:** `cellSize` is measured in CSS px on *your screen*. The preview
frame has your screen's aspect ratio and scales cells down to fit, and PNG exports
scale them up, so the preview, the PNG and the live wallpaper all show the same grid.

**Idle cost:** the animation loop runs only while something moves. In live mode it
sleeps once cells settle and wakes on cursor movement (unless an ambient motion is on).

**Default:** opens on its own look (`DEFAULT_LOOK` in `src/ui/presets.js`: sans glyphs from the
detailed ramp at 7 px cells, vivid photo colors, auto levels, brightness +0.08, ink trail; sound
off), with no preset selected, and `assets/default.jpg` developing in (falling back to
`assets/black-hole.png`): save any picture as `assets/default.jpg` to change it. *Reset all
settings* returns to it.

**Base look (the Black Hole preset, `DEFAULT_CONFIG`):** monospace glyphs, 9 px cells,
characters ` ._:;+/>=][{}*$#@`, the photo in its own colors on `#0b0b0a`, contrast 1.15, ink
trail on the cursor, ink `#69abff` for the dropzone ring. Every preset is applied over it.

**Presets** (`src/ui/presets.js`): each is a complete look over the defaults; the button of the
preset your settings match is highlighted.

| Preset | What it does |
| --- | --- |
| Black Hole | The base look above |
| Asciify Dropzone | Sans glyphs at a 0.8 aspect, vivid photo colors (each cell's hue at full brightness, saturation 1.15, scaled by `0.38 + 0.62 × tone`), auto levels, brightness +0.08 |
| Obsidian Halo | Breathing character corona around a clear middle, ivory on obsidian |
| Wrapped Topographic | Domain-warped seismic contours pulsing at 116 BPM; click sends a shockwave |
| Editorial Dune | 64-level Bayer 8×8 ordered dither of the photo in sand on umber |
| Optical Wave | Click sends a liquid-glass wave that bends the picture |
| Cyanotype Plate | Riemersma dither along a Hilbert curve on perceptual lightness, paper on Prussian blue |
| Ember Horizon | Bayer tick screen of a horizon glow that follows the pointer |
| Caustics Atelier | Light filaments of moving water, ink on warm bone |
| Contour Survey | Slow survey lines with an index line every fifth |
| Zero-WebGL SaaS | A still Bayer 8×8 surface: no animation, draws once |

The template presets blend their scene with your photo (*screen*), so they work on any image
and in exported wallpapers. Set *Scene & click → Blend* to *Replace* for the scene alone.
Animated scenes draw at about 30 fps unless the pointer is moving, to stay light as a wallpaper.

**Cursor (Interactivity → Cursor):**
- **Trail** (default): the cursor stirs a small fluid, and in its wake sparse characters fill
  in and dense ones open up, then settle. Strength 60%, width 30%.
- **Glow**: exactly the Trail (same fluid, strength and width), with its wake lit from the
  *Hot* color where it is freshly stirred to the *Tail* color as it settles, plus a soft
  *Bloom* of light around it (0–200%).
- **Off**.

Both work in exported wallpapers. *Physics (live)* adds repel / attract / swirl on top.

**Studio backdrop:** behind the studio's panels runs Asciify's *Shader Zine* background
(`src/ui/studioBackground.js`): AMOLED-dark, a true black → very deep purple → blue → pink ink
(`BACKGROUND_INK`) at 60% opacity over a pure black page, grain finish, lantern hover, a ring on click, dark scheme (`<html data-theme="dark">`),
glyphs on a ramp, speed 1, 10 px cells.

**Themes:** the default *Grain* theme (`styles/theme-grain.css`, after grainrad.com) puts flat,
slightly see-through terminal panels over it: flush boxes split by 1px lines, square corners, grey
text with white highlights, thin white-dot sliders, set in Geist Mono (Google Fonts; falls back to
JetBrains Mono / the system monospace offline). **◐ Theme** in the top-left card switches to the
earlier *Glass* theme (liquid glass with purple, blue and pink accents, in `styles/studio.css`),
and the choice is remembered. A copy of the files from before the change is in
`themes/liquid-glass/` (see [themes/README.md](themes/README.md)). The backdrop uses
[asciify-engine](https://github.com/ayangabryl/asciify-engine) 5.1.32 (MIT), vendored unbuilt in
`vendor/asciify-engine` (the published npm package, integrity-checked) and reached through the
import map in `index.html`, so there is still no build step. It loads separately: if it fails, the
studio runs on the plain background. It pauses off screen and in hidden tabs, holds a still frame
under reduced motion, and is removed on page unload. It is part of the studio only, not of
exported wallpapers. To update it, replace `vendor/asciify-engine` with a newer package's
contents.

The trail fluid in `src/engine/inkTrail.js` is ported from
[asciify-engine](https://github.com/ayangabryl/asciify-engine) (MIT), with the same constants,
so the wake moves the same way. The halo, contour, topographic and caustics scenes in
`src/engine/scenes.js` follow that engine's background shaders, rewritten for the CPU.

**HEIC photos:** Safari decodes them natively. In other browsers the first HEIC drop
downloads a small decoder ([heic2any](https://github.com/alexcorvi/heic2any), MIT) from
jsDelivr; nothing is fetched for other formats. Self-host it by changing
`HEIC_DECODER_URL` in `src/ui/imageLoader.js`.

## Using the live wallpaper

The exported `*-wallpaper.html` is one file with the engine, your settings and the
image (WebP, 2048 px max) embedded. It works offline.

- **Windows: [Lively Wallpaper](https://github.com/rocksdanister/lively)** (free, open source): *Add Wallpaper* → choose the `.html`. To get cursor interaction, set *Settings → Wallpaper → Wallpaper input* to *Mouse*.
- **Wallpaper Engine** (Steam): *Create Wallpaper* → open the `.html` as a web wallpaper.
- **macOS: [Plash](https://sindresorhus.com/plash)**: add the file as a website.
- **Any browser:** open it and press F11.

## Project structure

```
index.html                 Studio shell
styles/studio.css          Studio UI layout and the Glass theme
styles/theme-grain.css     Grain theme (default), layered on top; ◐ Theme turns it off
themes/liquid-glass/       Snapshot of the original Glass version (reference only)
docs/                      demo.mp4, preview.png (link previews)
icons/                     Logo and app icons (PNG)
manifest.webmanifest, sw.js  Install as an app; offline support (network first, then cache)
robots.txt, sitemap.xml   For search engines (submit sitemap.xml in Google Search Console)
src/
├── main.js                Wiring: image input, engine, controls, export buttons, shortcuts
├── engine/                Everything that also ships inside exported wallpapers
│   ├── config.js          DEFAULT_CONFIG (single source of truth), ramps, tone mapping
│   ├── imageProcessor.js  Samples the image to one pixel per cell (cover crop, luminance + RGB)
│   ├── physics.js         Spring-damped cursor forces (repel / attract / swirl)
│   ├── inkTrail.js        Cursor trail fluid (from asciify-engine, MIT)
│   ├── scenes.js          Animated scenes: halo, contour, topographic, caustics, horizon, gradient
│   ├── ditherRenderer.js  Bayer 8×8 and Riemersma (Hilbert curve) dither renderers
│   ├── asciiRenderer.js   Glyph renderer
│   ├── dotRenderer.js     Halftone renderer
│   └── engine.js          Renderer registry, grid building, on-demand animation loop, renderStill()
├── export/
│   ├── htmlExporter.js    Inlines engine/*.js + config + image into one .html
│   ├── pngExporter.js     Resolution presets + still render
│   └── download.js
├── effects/liquid-metal-button/
│   ├── liquid-metal-button.html  Authored Liquid Metal Button source, kept byte-for-byte (sha256 76624e881a3a…)
│   └── LICENSE
├── state/shareLink.js     Config ⇄ URL hash
└── ui/
    ├── controls.js        Declarative CONTROL_SCHEMA → rendered, bound controls
    ├── presets.js         Presets (complete looks) and brand palettes
    ├── studioBackground.js  Asciify Shader Zine backdrop behind the studio
    ├── sounds.js          Click sounds for options (Web Audio, no files); "♪ Sound" cycles Bubble / Glass / Off (off by default)
    ├── liquidMetalButton.js  Liquid Metal hover effect on the Live wallpaper button: the authored
    │                      document in an allow-scripts-only iframe, SHA-256 checked, sized to the
    │                      button, shown only while the mouse is over it; loads when the mouse enters
    │                      the Export box and unloads a few seconds after it leaves
    ├── dropRing.js        Character-ring border of the dropzone (idle / drag-over / hidden)
    ├── imageLoader.js     Photo decoding incl. HEIC fallback
    └── sampleImage.js     Procedural sample scene
```

### Engine module rules

`htmlExporter.js` builds the wallpaper by fetching `src/engine/*.js`, removing
`import` lines and `export` keywords, and concatenating them into one classic
`<script>`. So engine files must:

1. put imports at the top and import only from sibling engine files,
2. use top-level names that are unique across the engine folder,
3. not touch the studio's DOM (they run on their own in the wallpaper).

If you add an engine file, add it to `ENGINE_MODULES` in `htmlExporter.js` in dependency order.

### Adding an effect

Renderers register through `registerRenderer()` in `engine.js`:

```js
registerRenderer({
  id: 'myEffect',
  name: 'My effect',
  tier: 'free', // or 'pro' later
  measureCell(ctx, cellPx, cfg) { return { cw: cellPx, ch: cellPx }; },
  draw(ctx, grid, dx, dy, cfg) {
    // grid: { n, order, tone, color, glyph, hx, hy, cellPx, ... }
    // dx/dy: per-cell offsets from physics + parallax + ambient motion
  },
});
```

Then add its id to the `mode` segmented control in `src/ui/controls.js`.

## Performance notes

Measured at 1536×864 with 12 px cells (about 15.7k ASCII cells), Chromium:

| Case | Draw time |
| --- | --- |
| ASCII, realistic image (≈200–400 colors after quantization) | ~15 ms |
| ASCII mono / duotone | ~15 ms |
| Halftone, original colors | ~11 ms |
| ASCII, pure random-noise image (4k+ colors), worst case | ~38 ms |

Cells are drawn in color-grouped order, so `fillStyle` changes once per color, not once per cell.
The natural next step for bigger grids is a glyph atlas (`drawImage`) or the WebGL path below.

## Roadmap

- Edge-aware hybrid mode (Sobel contours drawn as `/ \ | -`, dots for shading)
- WebGL renderer for very dense grids and shader effects
- Pro packs (CRT curvature, chromatic aberration, fluid, audio reactive, AI depth maps) loaded
  through the same registry, unlocked with a license key checked by a small serverless function
  and kept in `localStorage`, with no accounts
- Port to Vite + TypeScript once a build step is worth it: the modules already map 1:1 to `.ts` files

## License

MIT, see [LICENSE](LICENSE).

Third-party code included here keeps its own license:

- [asciify-engine](https://github.com/ayangabryl/asciify-engine) (MIT), in `vendor/asciify-engine`
  with its LICENSE; the cursor trail in `src/engine/inkTrail.js` is ported from it.
- Liquid Metal Button from [ThreeUI](https://github.com/MengTo/threeui) (`@designcodeio/threeui`,
  MIT, © 2026 Meng To), in `src/effects/liquid-metal-button/` with its
  [LICENSE](src/effects/liquid-metal-button/LICENSE).

Fonts are loaded from Google Fonts at runtime and not bundled: Geist Mono (the Grain theme) and
Inter (the Liquid Metal label), both under the SIL Open Font License.
