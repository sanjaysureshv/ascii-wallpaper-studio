import { normalizeConfig } from '../engine/config.js';
import { sourceSize } from '../engine/imageProcessor.js';
import { downloadBlob, slugify } from './download.js';

/** Engine files in dependency order. They are concatenated into the wallpaper. */
const ENGINE_MODULES = [
  'config.js',
  'imageProcessor.js',
  'physics.js',
  'inkTrail.js',
  'scenes.js',
  'asciiRenderer.js',
  'dotRenderer.js',
  'ditherRenderer.js',
  'engine.js',
];

/** Remove ES module syntax so the engine files can share one classic <script>. */
export function stripModuleSyntax(source) {
  return source
    .replace(/^\s*import\s[^;]*;[ \t]*$/gm, '')
    .replace(/^export\s+(?=(?:async\s+)?function\b|const\b|let\b|class\b)/gm, '');
}

let bundleCache = null;

/** Fetch the engine's own source files and inline them (needs the studio served over http/https). */
export function buildEngineBundle() {
  bundleCache ??= Promise.all(
    ENGINE_MODULES.map(async (file) => {
      const res = await fetch(new URL(`../engine/${file}`, import.meta.url));
      if (!res.ok) throw new Error(`Could not load engine/${file} (${res.status})`);
      return `/* ---- engine/${file} ---- */\n${stripModuleSyntax(await res.text())}`;
    }),
  )
    .then((parts) => parts.join('\n'))
    .catch((err) => {
      bundleCache = null;
      throw err;
    });
  return bundleCache;
}

/**
 * Re-encode the source image small enough to embed. The engine samples it
 * down to one pixel per cell anyway, so 2048 px on the long side is plenty.
 */
export function encodeImage(img, maxSide = 2048, quality = 0.85) {
  const { w, h } = sourceSize(img);
  const k = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL('image/webp', quality);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
}

export function buildWallpaperHtml(engineSource, imageDataUrl, config, title) {
  const cfg = normalizeConfig(config);
  const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  const script = `(function () {
'use strict';
${engineSource}
/* ---- wallpaper bootstrap ---- */
const CONFIG = ${json(cfg)};
const IMAGE_SRC = ${json(imageDataUrl)};
const img = new Image();
img.onload = function () {
  const engine = createEngine(document.getElementById('wallpaper'), CONFIG);
  engine.setImage(img);
  engine.reveal({ duration: 1200 });
  window.wallpaper = engine;
};
img.src = IMAGE_SRC;
})();`.replace(/<\/(script)/gi, '<\\/$1');

  const safeTitle = String(title).replace(/[<>&"]/g, '');
  return `<!DOCTYPE html>
<!-- Live wallpaper made with ASCII Wallpaper Studio (MIT). Open in a browser or load into
     Lively Wallpaper (Windows), Wallpaper Engine (Steam) or Plash (macOS). -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: ${cfg.bg}; }
  canvas { display: block; width: 100vw; height: 100vh; touch-action: none; }
</style>
</head>
<body>
<canvas id="wallpaper"></canvas>
<script>
${script}
</script>
</body>
</html>
`;
}

export async function exportHtml(img, config, name) {
  const engineSource = await buildEngineBundle();
  const html = buildWallpaperHtml(engineSource, encodeImage(img), config, `${name} · ASCII wallpaper`);
  const blob = new Blob([html], { type: 'text/html' });
  downloadBlob(blob, `${slugify(name)}-wallpaper.html`);
  return blob.size;
}
