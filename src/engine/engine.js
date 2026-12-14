import { normalizeConfig, toneValue, hexToRgb, ANIMATED_SCENES } from './config.js';
import { computeScene } from './scenes.js';
import { sampleImage } from './imageProcessor.js';
import { createPhysics, stepPhysics, resetPhysics } from './physics.js';
import { InkTrail } from './inkTrail.js';
import { asciiRenderer } from './asciiRenderer.js';
import { dotRenderer } from './dotRenderer.js';
import { bayerRenderer, riemersmaRenderer } from './ditherRenderer.js';

/* ------------------------------------------------------------------ */
/* Renderer registry: the plugin hook for free and future pro effects. */
/* A renderer is { id, name, tier, measureCell(ctx, cellPx, cfg),      */
/* draw(ctx, grid, dx, dy, cfg) }.                                     */
/* ------------------------------------------------------------------ */

const RENDERERS = new Map();

export function registerRenderer(renderer) {
  RENDERERS.set(renderer.id, renderer);
}

export function listRenderers() {
  return [...RENDERERS.values()];
}

function getRenderer(id) {
  return RENDERERS.get(id) || asciiRenderer;
}

registerRenderer(asciiRenderer);
registerRenderer(dotRenderer);
registerRenderer(bayerRenderer);
registerRenderer(riemersmaRenderer);

/* ------------------------------------------------------------------ */
/* Grid building + drawing (shared by the live engine and PNG export)  */
/* ------------------------------------------------------------------ */

/**
 * cellSize is defined in CSS px on the viewer's screen. A surface that is
 * smaller (the studio preview) or larger (a 4K PNG) than the screen scales
 * cells by the same factor, so every output looks like the preview.
 */
export function cellScale(w, h, refW, refH) {
  return Math.max(w, h) / Math.max(refW, refH);
}

function rgbString(r, g, b, cache) {
  const key = (r << 16) | (g << 8) | b;
  let s = cache.get(key);
  if (!s) {
    s = `rgb(${r},${g},${b})`;
    cache.set(key, s);
  }
  return s;
}

/**
 * Draw order grouped by color, so renderers switch fillStyle (and close
 * paths) once per color instead of once per cell. Computed once per grid.
 */
function colorOrder(color, n, uniform) {
  const order = new Uint32Array(n);
  for (let i = 0; i < n; i++) order[i] = i;
  if (uniform) return order;
  const ids = new Map();
  const key = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    let id = ids.get(color[i]);
    if (id === undefined) ids.set(color[i], (id = ids.size));
    key[i] = id;
  }
  return order.sort((a, b) => key[a] - key[b] || a - b);
}

export function buildGrid(ctx, img, w, h, cfg, scale) {
  const renderer = getRenderer(cfg.mode);
  const cellPx = Math.max(2, cfg.cellSize * scale);
  const { cw, ch, font = '' } = renderer.measureCell(ctx, cellPx, cfg);
  const cols = Math.max(1, Math.floor(w / cw));
  const rows = Math.max(1, Math.floor(h / ch));
  const x0 = (w - cols * cw) / 2;
  const y0 = (h - rows * ch) / 2;
  const n = cols * rows;
  const sample = sampleImage(img, cols, rows, cw, ch);

  const glyphs = Array.from(cfg.ramp);
  const blankGlyph = Uint8Array.from(glyphs, (g) => (g.trim() === '' ? 1 : 0));
  const gl = glyphs.length;

  const tone = new Float32Array(n);
  const glyph = new Uint16Array(n);
  const color = new Array(n);
  const rgb = new Uint8ClampedArray(n * 3); // each cell's color as numbers (for color flow blending)
  const hue = new Float32Array(n * 3); // photo colors: the cell's hue at full brightness, saturation applied
  const hx = new Float32Array(n);
  const hy = new Float32Array(n);

  const fg = hexToRgb(cfg.fg);
  const ac = hexToRgb(cfg.accent);
  const fgStr = `rgb(${fg[0]},${fg[1]},${fg[2]})`;
  const cache = new Map();
  const mode = cfg.colorMode;
  const [lo, hi] = cfg.levels ? levelsOf(sample.lum) : [0, 1];

  // Photo colors as the Asciify field draws them: the hue at full brightness, scaled by tone
  const sat = cfg.saturation;
  for (let i = 0; i < n; i++) {
    const p = i * 3;
    const r = sample.rgb[p] / 255;
    const g = sample.rgb[p + 1] / 255;
    const b = sample.rgb[p + 2] / 255;
    const m = Math.max(r, g, b, 0.03);
    let hr = r / m;
    let hg = g / m;
    let hb = b / m;
    const luma = 0.2126 * hr + 0.7152 * hg + 0.0722 * hb;
    hr = luma + (hr - luma) * sat;
    hg = luma + (hg - luma) * sat;
    hb = luma + (hb - luma) * sat;
    // Saturation can push a channel past 0–1; clamp as the shader does
    hue[p] = hr < 0 ? 0 : hr > 1 ? 1 : hr;
    hue[p + 1] = hg < 0 ? 0 : hg > 1 ? 1 : hg;
    hue[p + 2] = hb < 0 ? 0 : hb > 1 ? 1 : hb;
  }

  /** Cell i's color drawn at tone t, as numbers. */
  function inkRgb(i, t, out) {
    const p = i * 3;
    if (mode === 'mono') {
      out[0] = fg[0];
      out[1] = fg[1];
      out[2] = fg[2];
    } else if (mode === 'duotone') {
      out[0] = (ac[0] + (fg[0] - ac[0]) * t) & 0xf0;
      out[1] = (ac[1] + (fg[1] - ac[1]) * t) & 0xf0;
      out[2] = (ac[2] + (fg[2] - ac[2]) * t) & 0xf0;
    } else if (mode === 'vivid') {
      const k = 255 * (0.38 + 0.62 * t);
      out[0] = Math.min(255, hue[p] * k) & 0xf0;
      out[1] = Math.min(255, hue[p + 1] * k) & 0xf0;
      out[2] = Math.min(255, hue[p + 2] * k) & 0xf0;
    } else {
      // The photo's own color; when an effect moves the cell off its resting tone, brighten or darken with it
      const rest = tone[i];
      const k = t === rest ? 1 : (0.38 + 0.62 * t) / (0.38 + 0.62 * rest);
      out[0] = Math.min(255, sample.rgb[p] * k) & 0xf0;
      out[1] = Math.min(255, sample.rgb[p + 1] * k) & 0xf0;
      out[2] = Math.min(255, sample.rgb[p + 2] * k) & 0xf0;
    }
    return out;
  }
  const tmp = [0, 0, 0];
  /** Cell i's color at tone t, as a CSS string (cached). Used when a hover changes a cell's tone. */
  const inkAt = (i, t) => {
    if (mode === 'mono') return fgStr;
    inkRgb(i, t, tmp);
    return rgbString(tmp[0], tmp[1], tmp[2], cache);
  };
  const glyphAt = (t) => Math.min(gl - 1, (t * gl) | 0);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      hx[i] = x0 + (c + 0.5) * cw;
      hy[i] = y0 + (r + 0.5) * ch;
      const t = toneValue(sample.lum[i], cfg, lo, hi);
      tone[i] = t;
      glyph[i] = glyphAt(t);
      color[i] = inkAt(i, t);
      const p = i * 3;
      inkRgb(i, t, tmp);
      rgb[p] = tmp[0];
      rgb[p + 1] = tmp[1];
      rgb[p + 2] = tmp[2];
    }
  }

  const order = colorOrder(color, n, mode === 'mono');
  return {
    renderer, scale, cellPx, cols, rows, cw, ch, x0, y0, n, font,
    tone, glyph, glyphs, blankGlyph, color, rgb, order, hx, hy, inkAt, glyphAt,
    inkRgbAt: inkRgb,
  };
}

/** The photo's darkest and brightest luminance, ignoring the extreme 1% at each end. */
function levelsOf(lum) {
  const bins = new Uint32Array(256);
  for (let i = 0; i < lum.length; i++) bins[Math.min(255, (lum[i] * 255) | 0)]++;
  const cut = lum.length * 0.01;
  let lo = 0;
  let hi = 255;
  for (let acc = 0; lo < 255 && (acc += bins[lo]) <= cut; ) lo++;
  for (let acc = 0; hi > 0 && (acc += bins[hi]) <= cut; ) hi--;
  return hi - lo > 8 ? [lo / 255, (hi + 1) / 255] : [0, 1];
}

/** `fx` is optional per-frame state passed to renderers, e.g. { reveal: { cx, cy, r, band } }. */
export function drawGrid(ctx, grid, dx, dy, cfg, w, h, fx = null) {
  ctx.fillStyle = cfg.bg;
  ctx.fillRect(0, 0, w, h);
  if (grid) grid.renderer.draw(ctx, grid, dx, dy, cfg, fx);
}

/** Viewer's screen size in CSS px (falls back to the window if the screen reports 0, e.g. in a hidden tab). */
function screenSize() {
  return {
    w: screen.width || window.innerWidth || 1920,
    h: screen.height || window.innerHeight || 1080,
  };
}

/** Render a single static frame onto any canvas at its pixel size (PNG export). */
export function renderStill(canvas, img, config, opts = {}) {
  const cfg = normalizeConfig(config);
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const grid = buildGrid(ctx, img, w, h, cfg, cellScale(w, h, opts.refW || w, opts.refH || h));
  const zero = new Float32Array(grid.n);
  let fx = null;
  if (cfg.scene !== 'none') {
    // A still of the scene, blended as the live engine does
    const s = new Float32Array(grid.n);
    computeScene(s, grid, cfg, opts.time ?? 0, null, w, h, {});
    const live = new Float32Array(grid.n);
    for (let i = 0; i < grid.n; i++) {
      let v = grid.tone[i];
      if (cfg.sceneBlend === 'replace') v += (s[i] - v) * cfg.sceneAmount;
      else if (cfg.sceneBlend === 'multiply') v *= 1 - cfg.sceneAmount + cfg.sceneAmount * s[i];
      else v += (1 - v) * s[i] * cfg.sceneAmount;
      live[i] = Math.min(1, v);
    }
    fx = { tone: live };
  }
  drawGrid(ctx, grid, zero, zero, cfg, w, h, fx);
  return grid;
}

/* ------------------------------------------------------------------ */
/* Live engine: sizing, pointer input and an on-demand animation loop  */
/* ------------------------------------------------------------------ */

/**
 * The loop only runs while something moves. Static mode draws once and
 * stops; interactive mode wakes on pointer movement and sleeps again when
 * every cell has settled (unless an ambient motion is on).
 */
export function createEngine(canvas, initialConfig = {}, opts = {}) {
  const ctx = canvas.getContext('2d');
  const reference = opts.reference || screenSize;
  const maxDpr = opts.maxDpr || 2;

  let cfg = normalizeConfig(initialConfig);
  let img = null;
  let grid = null;
  let phys = null;
  let dx = new Float32Array(0);
  let dy = new Float32Array(0);
  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let raf = 0;
  let lastTime = 0;
  const t0 = performance.now();
  const pointer = { x: 0, y: 0, active: false };
  const par = { x: 0, y: 0 };
  const fpsMeter = { frames: 0, since: 0, fps: 0 };
  let reveal = null; // { x, y, start, duration } while an image "develops" in
  let heat = new Float32Array(0); // glow: per cell, how strongly the trail stirs it (0–1)
  let bloomCanvas = null; // glow: the wake at one pixel per cell, drawn blurred over the picture
  let flowHot = hexToRgb(cfg.flowColor);
  let flowCool = hexToRgb(cfg.flowTail);
  let trail = null; // ink trail fluid, sized to the canvas
  let fold = new Float32Array(0); // per cell: how far the trail flips its tone (0–1)
  let trailAt = 0; // time of the last trail step
  let dyn = new Float32Array(0); // per-frame tone after scene, clicks and trail
  let src = new Int32Array(0); // per-frame: which cell's picture each cell shows (the wave bends it)
  let sceneBuf = new Float32Array(0);
  const sceneState = {}; // scenes that follow the pointer keep their smoothed position here
  let clicks = []; // { x, y, t0, type } in canvas CSS px

  /**
   * One frame's tones: the photo's tone (seen through the click wave), blended with the scene,
   * lifted by click shockwaves, then flipped in the trail's wake. Returns whether `src` is in use.
   */
  function composeTones(now, trailOn, sceneOn) {
    const { n, cols, rows, cw, ch, x0, y0, hx, hy, tone } = grid;
    const time = (now - t0) / 1000;
    clicks = clicks.filter((c) => now - c.t0 < 4500);
    const waves = clicks.filter((c) => c.type === 'wave');
    const shocks = clicks.filter((c) => c.type === 'shock');
    if (sceneOn) {
      const p = pointer.active ? { x: pointer.x / cssW, y: pointer.y / cssH } : null;
      computeScene(sceneBuf, grid, cfg, time, p, cssW, cssH, sceneState);
    }
    const amount = cfg.sceneAmount;
    const blend = cfg.sceneBlend;
    const H = cssH;
    for (let i = 0; i < n; i++) {
      let j = i;
      let lift = 0;
      if (waves.length) {
        // Liquid glass: a ring of ripples runs out from the click and bends what is behind it
        let ox = 0;
        let oy = 0;
        for (const c of waves) {
          const age = (now - c.t0) / 1000;
          const ex = (hx[i] - c.x) / H;
          const ey = (hy[i] - c.y) / H;
          const d = Math.hypot(ex, ey) || 1e-6;
          const g = d - age * 0.6;
          const env = Math.exp(-((g / 0.12) ** 2)) * Math.exp(-age * 0.75);
          const disp = Math.sin(g * 32) * env * 0.06 * H;
          ox += (ex / d) * disp;
          oy += (ey / d) * disp;
          // Crests catch the light, so the glass reads even over a dark picture
          lift += env * Math.max(0, Math.sin(g * 32)) ** 3 * 0.4;
        }
        const sc = Math.max(0, Math.min(cols - 1, Math.floor((hx[i] - ox - x0) / cw)));
        const sr = Math.max(0, Math.min(rows - 1, Math.floor((hy[i] - oy - y0) / ch)));
        j = sr * cols + sc;
      }
      src[i] = j;
      let v = tone[j];
      if (sceneOn) {
        const s = sceneBuf[i];
        if (blend === 'replace') v += (s - v) * amount;
        else if (blend === 'multiply') v *= 1 - amount + amount * s;
        else v += (1 - v) * s * amount; // screen
      }
      for (const c of shocks) {
        // Seismic shockwave: a bright ring that widens and fades
        const age = (now - c.t0) / 1000;
        const d = Math.hypot(hx[i] - c.x, hy[i] - c.y) / H;
        v += Math.exp(-(((d - age * 0.95) / 0.1) ** 2)) * Math.exp(-age * 0.85) * 0.85;
      }
      v += lift;
      if (v > 1) v = 1;
      if (trailOn) v += (1 - 2 * v) * fold[i];
      dyn[i] = v;
    }
    return waves.length > 0;
  }

  /** The trail fluid for the current canvas shape (128 points along the longer side). */
  function trailField() {
    const { width, height } = InkTrail.gridFor(cssW, cssH);
    if (!trail || trail.width !== width || trail.height !== height) trail = new InkTrail(width, height);
    return trail;
  }

  /**
   * Step the trail and work out each cell's fold, as the Asciify field's trail hover:
   * density = stir × strength, then a smoothstep over 0–0.38. Returns whether the trail is still moving.
   */
  function updateTrail(now) {
    const t = trailField();
    const dt = trailAt ? Math.max(0, now - trailAt) / 1000 : 1 / 60;
    trailAt = now;
    t.step(dt);
    const glow = cfg.hover === 'glow';
    if (!t.active) {
      trailAt = 0;
      fold.fill(0);
      heat.fill(0);
      return false;
    }
    const { n, hx, hy } = grid;
    const k = cfg.trailStrength / 0.38;
    const iw = 1 / cssW;
    const ih = 1 / cssH;
    for (let i = 0; i < n; i++) {
      const s = t.sample(hx[i] * iw, hy[i] * ih) * k;
      const d = s > 1 ? 1 : s;
      fold[i] = d * d * (3 - 2 * d);
      // Glow follows the same wake: hot where it is freshly stirred, cooling to the tail as it settles
      if (glow) heat[i] = s > 1.2 ? 1.2 : s;
    }
    return true;
  }

  /**
   * Glow bloom: the wake's colors at one pixel per cell, scaled up and blurred, added as light
   * over the characters so the trail glows into the space around it.
   */
  function drawBloom() {
    const { cols, rows, x0, y0, cw, ch, n } = grid;
    if (!bloomCanvas || bloomCanvas.width !== cols || bloomCanvas.height !== rows) {
      bloomCanvas = document.createElement('canvas');
      bloomCanvas.width = cols;
      bloomCanvas.height = rows;
    }
    const bctx = bloomCanvas.getContext('2d');
    const image = bctx.createImageData(cols, rows);
    const px = image.data;
    let any = false;
    for (let i = 0; i < n; i++) {
      const h = heat[i];
      if (h < 0.02) continue;
      any = true;
      const t = h > 1 ? 1 : h;
      const p = i * 4;
      px[p] = flowCool[0] + (flowHot[0] - flowCool[0]) * t;
      px[p + 1] = flowCool[1] + (flowHot[1] - flowCool[1]) * t;
      px[p + 2] = flowCool[2] + (flowHot[2] - flowCool[2]) * t;
      px[p + 3] = 255 * Math.min(1, h * 0.9);
    }
    if (!any) return;
    bctx.putImageData(image, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, cfg.glowBloom);
    ctx.imageSmoothingEnabled = true;
    ctx.filter = `blur(${Math.max(2, Math.min(cw, ch) * 1.6)}px)`;
    ctx.drawImage(bloomCanvas, x0, y0, cols * cw, rows * ch);
    if (cfg.glowBloom > 1) {
      // Past 100%: a second, wider pass
      ctx.globalAlpha = Math.min(1, cfg.glowBloom - 1);
      ctx.filter = `blur(${Math.max(4, Math.min(cw, ch) * 4)}px)`;
      ctx.drawImage(bloomCanvas, x0, y0, cols * cw, rows * ch);
    }
    ctx.restore();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    cssW = Math.max(1, rect.width);
    cssH = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    rebuild();
  }

  function rebuild() {
    if (!img || !cssW) {
      if (!img) grid = null;
      requestRender();
      return;
    }
    const ref = reference();
    grid = buildGrid(ctx, img, cssW, cssH, cfg, cellScale(cssW, cssH, ref.w, ref.h));
    if (!phys || phys.n !== grid.n) {
      phys = createPhysics(grid.n);
      dx = new Float32Array(grid.n);
      dy = new Float32Array(grid.n);
      heat = new Float32Array(grid.n);
      fold = new Float32Array(grid.n);
      dyn = new Float32Array(grid.n);
      src = new Int32Array(grid.n);
      sceneBuf = new Float32Array(grid.n);
    }
    flowHot = hexToRgb(cfg.flowColor);
    flowCool = hexToRgb(cfg.flowTail);
    requestRender();
  }

  function requestRender() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function updateMotion(now, f) {
    const time = (now - t0) / 1000;
    const vmax = stepPhysics(phys, grid, pointer, cfg, f);

    let tx = 0;
    let ty = 0;
    if (pointer.active) {
      tx = (pointer.x / cssW) * 2 - 1;
      ty = (pointer.y / cssH) * 2 - 1;
    } else if (cfg.ambient === 'orbit') {
      tx = Math.cos(time * 0.35) * 0.7;
      ty = Math.sin(time * 0.5) * 0.5;
    }
    const ease = 1 - Math.pow(0.9, f);
    par.x += (tx - par.x) * ease;
    par.y += (ty - par.y) * ease;
    const parMoving = Math.abs(tx - par.x) + Math.abs(ty - par.y) > 0.0005;
    if (!parMoving) {
      par.x = tx;
      par.y = ty;
    }

    const { n, tone, hx, hy } = grid;
    const depthPx = cfg.depth * grid.cellPx * 3;
    const waveAmp = cfg.ambient === 'wave' ? grid.cellPx * 0.5 : 0;
    for (let i = 0; i < n; i++) {
      const t = tone[i];
      dx[i] = phys.ox[i] - par.x * t * depthPx;
      let oy = phys.oy[i] - par.y * t * depthPx;
      if (waveAmp) oy += Math.sin(time * 1.8 + hx[i] * 0.012 + hy[i] * 0.02) * waveAmp * (0.35 + 0.65 * t);
      dy[i] = oy;
    }
    return vmax > 0.01 || parMoving || cfg.ambient !== 'none';
  }

  function frame(now) {
    raf = 0;
    const sceneOn = !!grid && cfg.scene !== 'none' && sceneBuf.length === grid.n;
    const sceneMoving = sceneOn && (ANIMATED_SCENES.includes(cfg.scene) || cfg.beat > 0);
    // A scene moving on its own is drawn at about 30 fps, to keep a wallpaper light on the CPU;
    // anything that follows the pointer still gets every frame
    const busy = reveal || clicks.length || (trail && trail.active) || cfg.interactive;
    if (sceneMoving && !busy && lastTime && now - lastTime < 31) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const f = lastTime ? Math.min((now - lastTime) / 16.667, 3) : 1;
    lastTime = now;

    let keepGoing = false;
    if (grid && cfg.interactive) keepGoing = updateMotion(now, f);

    let fx = null;
    // Ink trail: the wake of the cursor flips tones, sparse characters filling in, dense ones opening up.
    // Glow is the same trail, its wake also lit in the glow colors.
    const glowOn = cfg.hover === 'glow';
    const trailOn = !!grid && (cfg.hover === 'trail' || glowOn) && !!trail && fold.length === grid.n && updateTrail(now);
    if (trailOn || sceneOn || (grid && clicks.length)) {
      const bent = composeTones(now, trailOn, sceneOn);
      fx = { tone: dyn, src: bent ? src : null };
      if (trailOn || clicks.length || sceneMoving) keepGoing = true;
    }
    if (trailOn && glowOn) fx = { ...fx, flow: { heat, rgb: grid.rgb, hot: flowHot, tail: flowCool } };

    // Radial develop: the image opens out in a growing circle with a lit wavefront
    if (reveal && grid) {
      if (!reveal.start) reveal.start = now;
      const p = Math.min(1, (now - reveal.start) / reveal.duration);
      if (p >= 1) {
        reveal = null;
      } else {
        const cx = reveal.x ?? cssW / 2;
        const cy = reveal.y ?? cssH / 2;
        const band = grid.cellPx * 6;
        const maxR = Math.hypot(Math.max(cx, cssW - cx), Math.max(cy, cssH - cy)) + band;
        fx = { ...fx, reveal: { cx, cy, r: (1 - Math.pow(1 - p, 3)) * maxR, band } };
        keepGoing = true;
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawGrid(ctx, grid, dx, dy, cfg, cssW, cssH, fx);
    if (trailOn && glowOn && cfg.glowBloom > 0) drawBloom();

    fpsMeter.frames++;
    if (now - fpsMeter.since > 1000) {
      fpsMeter.fps = Math.round((fpsMeter.frames * 1000) / (now - fpsMeter.since));
      fpsMeter.frames = 0;
      fpsMeter.since = now;
    }

    if (keepGoing) {
      raf = requestAnimationFrame(frame);
    } else {
      lastTime = 0;
      fpsMeter.frames = 0;
      fpsMeter.since = now;
    }
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height;
    if ((cfg.hover === 'trail' || cfg.hover === 'glow') && grid && e.pointerType !== 'touch') {
      const u = pointer.x / rect.width;
      const v = pointer.y / rect.height;
      // A little past the edge still stirs, so strokes run off the image cleanly
      if (u >= -0.05 && u <= 1.05 && v >= -0.05 && v <= 1.05) trailField().move(u, v, cfg.trailRadius, performance.now());
      else trail?.leave();
    }
    if (cfg.interactive || cfg.hover !== 'none') requestRender();
  }

  function onPointerGone() {
    trail?.leave();
    if (!pointer.active) return;
    pointer.active = false;
    if (cfg.interactive || cfg.hover !== 'none') requestRender();
  }

  function onMouseOut(e) {
    if (!e.relatedTarget) onPointerGone();
  }

  function onPointerUp(e) {
    if (e.pointerType === 'touch') onPointerGone();
  }

  function onPointerDown(e) {
    onPointerMove(e);
    if (cfg.click === 'none' || !grid || !pointer.active || e.button > 0) return;
    // Clicks on the studio's own buttons and fields are not clicks on the picture
    if (e.target?.closest?.('button, input, select, textarea, a, label, summary, [data-no-click-fx]')) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    clicks.push({ x: pointer.x, y: pointer.y, t0: performance.now(), type: cfg.click });
    if (clicks.length > 4) clicks.shift();
    requestRender();
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('blur', onPointerGone);
  document.addEventListener('mouseout', onMouseOut);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  return {
    setImage(source) {
      img = source;
      rebuild();
    },
    setConfig(partial) {
      const wasInteractive = cfg.interactive;
      cfg = normalizeConfig({ ...cfg, ...partial });
      if (wasInteractive && !cfg.interactive && phys) {
        resetPhysics(phys);
        dx.fill(0);
        dy.fill(0);
        par.x = par.y = 0;
      }
      if (cfg.hover !== 'glow') heat.fill(0);
      if (cfg.hover === 'none') {
        trail?.clear();
        fold.fill(0);
      }
      rebuild();
    },
    /**
     * Play the develop animation from (x, y) in canvas CSS px (default: centre).
     * Skipped when the user prefers reduced motion.
     */
    reveal(options = {}) {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      reveal = { x: options.x, y: options.y, duration: options.duration || 900, start: 0 };
      requestRender();
    },
    getConfig: () => ({ ...cfg }),
    getStats: () => ({
      cols: grid ? grid.cols : 0,
      rows: grid ? grid.rows : 0,
      running: raf !== 0,
      fps: fpsMeter.fps,
    }),
    resize,
    destroy() {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onPointerGone);
      document.removeEventListener('mouseout', onMouseOut);
    },
  };
}
