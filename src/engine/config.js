/**
 * Engine configuration: the single source of truth for every studio control.
 *
 * NOTE (applies to every file in src/engine/): these modules are inlined into
 * exported wallpapers by src/export/htmlExporter.js, which strips single-line
 * `import ... ;` statements and `export` keywords and concatenates the files.
 * So: keep imports at the top, only import from sibling engine files, and keep
 * top-level names unique across the engine folder.
 */

export const MONO_FONT =
  'ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

/** The dropzone look: a sans at weight 500, cells 0.8 as wide as tall, glyphs at 80% of the cell. */
export const SANS_FONT = '"Geist", Arial, "Helvetica Neue", sans-serif';

/** Character ramps, ordered dark → bright (sparse → dense on a dark background). */
export const RAMPS = {
  studio: ' ._:;+/>=][{}*$#@',
  classic: ' .:-=+*#%@',
  detailed: ' .\'`^",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  binary: ' 01',
  blocks: ' ░▒▓█',
  dots: ' ·•●',
  minimal: ' .oO@',
};

/**
 * Defaults = the "Black Hole" preset: monospace glyphs in the photo's own colors.
 * Other looks (the Asciify dropzone, the templates) are presets in src/ui/presets.js.
 */
export const DEFAULT_CONFIG = Object.freeze({
  // Mode & style
  mode: 'ascii', // 'ascii' | 'dots' | 'bayer' | 'riemersma' (any id registered with registerRenderer)
  ramp: RAMPS.studio,
  font: 'mono', // 'mono' (cell height = cellSize) | 'sans' (cell width = cellSize, 0.8 aspect)
  dotShape: 'circle', // 'circle' | 'square' | 'diamond' | 'cross'
  ditherMark: 'square', // bayer / riemersma: 'square' pixels or vertical 'tick' marks
  // Geometry (cellSize is in CSS px on the viewer's screen)
  cellSize: 9,
  gap: 0.15,
  depth: 0.35,
  // Tone & color
  levels: false, // stretch the photo's darkest–brightest range to the full ramp
  contrast: 1.15,
  brightness: 0,
  gamma: 1,
  saturation: 1.15, // vivid colors only
  invert: false,
  // 'original' the photo's own colors · 'vivid' each cell's hue at full brightness scaled by tone
  // (the Asciify look) · 'mono' one ink · 'duotone' shadow ink → ink
  colorMode: 'original',
  fg: '#69abff', // ink: the dropzone ring, and the glyphs in mono/duotone
  accent: '#1b2f66',
  bg: '#0b0b0a',
  // Interactivity (off by default: no cursor response)
  interactive: false,
  interaction: 'repel', // 'repel' | 'attract' | 'swirl'
  radius: 140,
  force: 1,
  ambient: 'none', // 'none' | 'wave' | 'orbit'
  // Cursor response, independent of the physics above:
  //  'trail' the ink trail: the cursor stirs a fluid, and in its wake sparse characters fill in
  //          and dense ones open up, then settle (as the Asciify dropzone)
  //  'glow'  the same ink trail, its wake lit from hot (fresh) to tail (fading) with a soft bloom
  hover: 'trail', // 'trail' | 'glow' | 'none'
  trailStrength: 0.6,
  trailRadius: 0.3,
  glowBloom: 0.8, // glow: strength of the soft light around the wake (0 = colored characters only)
  flowColor: '#ffe14a', // glow: fresh (hot) color at the cursor
  flowTail: '#ff5a1f', // glow: color the wake cools to
  // Scene: an animated field of light, blended with the photo
  //  halo · contour · topographic · caustics · horizon (pointer-tracked glow) · gradient (still)
  scene: 'none',
  sceneBlend: 'screen', // 'screen' adds the scene's light · 'multiply' shows the photo through it · 'replace' scene only
  sceneAmount: 1,
  sceneSpeed: 1,
  sceneScale: 1,
  beat: 0, // BPM: the scene pulses on the beat (0 = off)
  // Click: 'wave' bends the picture like liquid glass · 'shock' sends a bright ring
  click: 'none',
});

/** Scenes that move by themselves (keep the animation loop running). */
export const ANIMATED_SCENES = ['halo', 'contour', 'topographic', 'caustics', 'horizon'];

/** Merge an untrusted partial config (URL hash, saved file) over the defaults, keeping only known, well-typed keys. */
export function normalizeConfig(input) {
  const out = { ...DEFAULT_CONFIG };
  if (input && typeof input === 'object') {
    for (const key of Object.keys(DEFAULT_CONFIG)) {
      const value = input[key];
      if (typeof value !== typeof DEFAULT_CONFIG[key]) continue;
      if (typeof value === 'number' && !Number.isFinite(value)) continue;
      out[key] = value;
    }
  }
  if (!out.ramp) out.ramp = DEFAULT_CONFIG.ramp;
  out.cellSize = Math.max(2, out.cellSize);
  out.gamma = Math.max(0.05, out.gamma);
  out.glowBloom = Math.max(0, out.glowBloom);
  return out;
}

/**
 * Glow tint for cell i: blends the cell's own color toward the glow
 * gradient (tail → hot) by how strongly the trail stirs it. Returns null for still cells.
 * `flow` is { heat, rgb, hot: [r,g,b], tail: [r,g,b] } from the engine.
 */
export function flowTint(flow, i) {
  const h = flow.heat[i];
  if (h < 0.02) return null;
  const t = h > 1 ? 1 : h; // 1 = fresh, → 0 as it cools
  const a = Math.min(1, h * 1.6); // how much flow color covers the cell
  const p = i * 3;
  const fr = flow.tail[0] + (flow.hot[0] - flow.tail[0]) * t;
  const fg = flow.tail[1] + (flow.hot[1] - flow.tail[1]) * t;
  const fb = flow.tail[2] + (flow.hot[2] - flow.tail[2]) * t;
  const r = (flow.rgb[p] + (fr - flow.rgb[p]) * a) | 0;
  const g = (flow.rgb[p + 1] + (fg - flow.rgb[p + 1]) * a) | 0;
  const b = (flow.rgb[p + 2] + (fb - flow.rgb[p + 2]) * a) | 0;
  return `rgb(${r},${g},${b})`;
}

/**
 * Luminance (0–1) → tone (0–1) after levels (the photo's own darkest `lo` and brightest `hi`),
 * contrast, brightness, gamma and invert.
 */
export function toneValue(lum, cfg, lo = 0, hi = 1) {
  if (hi - lo > 0.02) lum = (lum - lo) / (hi - lo);
  let v = (lum - 0.5) * cfg.contrast + 0.5 + cfg.brightness;
  v = v < 0 ? 0 : v > 1 ? 1 : v;
  if (cfg.gamma !== 1) v = Math.pow(v, 1 / cfg.gamma);
  return cfg.invert ? 1 - v : v;
}

export function hexToRgb(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  if (h.length !== 6 || !Number.isFinite(n)) return [255, 255, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
