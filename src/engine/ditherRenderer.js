/**
 * Dither renderers: every cell is either inked or not.
 *  bayer      64-level ordered dither on an 8×8 Bayer matrix
 *  riemersma  error diffusion along a Hilbert curve (Riemersma), on OKLab-style perceptual lightness
 *
 * Cells are written into a small pixel buffer (3×3 px per cell) and scaled up without smoothing,
 * so even 3 px cells over a 4K screen draw quickly. Marks: 'square' fills the cell, 'tick' draws
 * a short vertical stroke (a tick screen).
 */

/** The 8×8 Bayer index matrix, values 0–63. */
const BAYER8 = (() => {
  let m = [[0]];
  for (let size = 1; size < 8; size *= 2) {
    const next = [];
    for (let y = 0; y < size * 2; y++) {
      next.push([]);
      for (let x = 0; x < size * 2; x++) {
        const q = (y < size ? 0 : 2) + (x < size ? 0 : 1);
        next[y].push(4 * m[y % size][x % size] + [0, 2, 3, 1][q]);
      }
    }
    m = next;
  }
  return Uint8Array.from(m.flat());
})();

const DITHER_SUB = 3; // buffer pixels per cell side
const ditherBuffer = { canvas: null, ctx: null, img: null };

function ditherSurface(cols, rows) {
  const w = cols * DITHER_SUB;
  const h = rows * DITHER_SUB;
  if (!ditherBuffer.canvas) {
    ditherBuffer.canvas =
      typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
    ditherBuffer.ctx = ditherBuffer.canvas.getContext('2d');
  }
  const { canvas, ctx } = ditherBuffer;
  if (canvas.width !== w || canvas.height !== h || !ditherBuffer.img) {
    canvas.width = w;
    canvas.height = h;
    ditherBuffer.img = ctx.createImageData(w, h);
  }
  return ditherBuffer;
}

/** Visit cells along a Hilbert curve covering the grid. Cached per grid. */
function hilbertOrder(grid) {
  if (grid.hilbert) return grid.hilbert;
  const { cols, rows } = grid;
  let size = 1;
  while (size < Math.max(cols, rows)) size *= 2;
  const order = new Uint32Array(cols * rows);
  let k = 0;
  for (let d = 0; d < size * size && k < order.length; d++) {
    // d → (x, y) on a Hilbert curve of side `size`
    let x = 0;
    let y = 0;
    let t = d;
    for (let s = 1; s < size; s *= 2) {
      const rx = 1 & (t / 2);
      const ry = 1 & (t ^ rx);
      if (ry === 0) {
        if (rx === 1) {
          x = s - 1 - x;
          y = s - 1 - y;
        }
        [x, y] = [y, x];
      }
      x += s * rx;
      y += s * ry;
      t = Math.floor(t / 4);
    }
    if (x < cols && y < rows) order[k++] = y * cols + x;
  }
  grid.hilbert = order;
  return order;
}

/**
 * Shared drawing: `inked(tones)` returns a Uint8Array, 1 where a cell is inked.
 * Honors the develop reveal (cells outside the circle stay empty, the wavefront is lit).
 */
function drawDither(ctx, grid, cfg, fx, inked) {
  const { cols, rows, n, cw, ch, x0, y0, hx, hy } = grid;
  const tones = fx && fx.tone ? fx.tone : grid.tone;
  const src = fx && fx.src;
  const on = inked(tones, grid);
  const { canvas, ctx: bctx, img } = ditherSurface(cols, rows);
  const data = img.data;
  data.fill(0);
  const W = cols * DITHER_SUB;
  const tick = cfg.ditherMark === 'tick';
  const rv = fx && fx.reveal;
  const r2 = rv ? rv.r * rv.r : 0;
  const rgb = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    let lit = on[i] === 1;
    let white = false;
    if (rv) {
      const ex = hx[i] - rv.cx;
      const ey = hy[i] - rv.cy;
      const d2 = ex * ex + ey * ey;
      if (d2 > r2) continue;
      const edge = rv.r - Math.sqrt(d2);
      if (edge < rv.band && Math.random() > edge / rv.band) lit = white = true;
    }
    if (!lit) continue;
    if (white) {
      rgb[0] = 236;
      rgb[1] = 244;
      rgb[2] = 255;
    } else {
      grid.inkRgbAt(src ? src[i] : i, Math.max(0.75, tones[i]), rgb);
    }
    const c = i % cols;
    const r = (i - c) / cols;
    for (let sy = 0; sy < DITHER_SUB; sy++) {
      for (let sx = 0; sx < DITHER_SUB; sx++) {
        if (tick && sx !== 1) continue; // a tick is the middle column
        const p = ((r * DITHER_SUB + sy) * W + c * DITHER_SUB + sx) * 4;
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      }
    }
  }
  bctx.putImageData(img, 0, 0);
  const smoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, x0, y0, cols * cw, rows * ch);
  ctx.imageSmoothingEnabled = smoothing;
}

export const bayerRenderer = {
  id: 'bayer',
  name: 'Bayer dither',
  tier: 'free',
  measureCell(ctx, cellPx) {
    return { cw: cellPx, ch: cellPx };
  },
  draw(ctx, grid, dx, dy, cfg, fx) {
    drawDither(ctx, grid, cfg, fx, (tones, g) => {
      const { cols, n } = g;
      const on = g.inkMask && g.inkMask.length === n ? g.inkMask : (g.inkMask = new Uint8Array(n));
      for (let i = 0; i < n; i++) {
        const c = i % cols;
        const r = (i - c) / cols;
        on[i] = tones[i] > (BAYER8[(r & 7) * 8 + (c & 7)] + 0.5) / 64 ? 1 : 0;
      }
      return on;
    });
  },
};

const RIEMERSMA_Q = 16;
const RIEMERSMA_W = (() => {
  // Most recent error weighs 1, the oldest 1/16; normalised to sum to 1
  const w = new Float32Array(RIEMERSMA_Q);
  let sum = 0;
  for (let k = 0; k < RIEMERSMA_Q; k++) sum += w[k] = Math.pow(1 / 16, (RIEMERSMA_Q - 1 - k) / (RIEMERSMA_Q - 1));
  for (let k = 0; k < RIEMERSMA_Q; k++) w[k] /= sum;
  return w;
})();

export const riemersmaRenderer = {
  id: 'riemersma',
  name: 'Riemersma dither',
  tier: 'free',
  measureCell(ctx, cellPx) {
    return { cw: cellPx, ch: cellPx };
  },
  draw(ctx, grid, dx, dy, cfg, fx) {
    drawDither(ctx, grid, cfg, fx, (tones, g) => {
      const { n } = g;
      const on = g.inkMask && g.inkMask.length === n ? g.inkMask : (g.inkMask = new Uint8Array(n));
      const order = hilbertOrder(g);
      const errs = new Float32Array(RIEMERSMA_Q);
      let head = 0; // ring buffer: errs[head] is the oldest
      for (let k = 0; k < order.length; k++) {
        const i = order[k];
        // Perceptual lightness: tone → linear light → cube root (OKLab's L)
        const L = Math.cbrt(Math.pow(tones[i], 2.2));
        let acc = 0;
        for (let q = 0; q < RIEMERSMA_Q; q++) acc += errs[(head + q) % RIEMERSMA_Q] * RIEMERSMA_W[q];
        const v = L + acc;
        const out = v > 0.5 ? 1 : 0;
        on[i] = out;
        errs[head] = v - out; // overwrite the oldest with the newest
        head = (head + 1) % RIEMERSMA_Q;
      }
      return on;
    });
  },
};
