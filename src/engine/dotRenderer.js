import { flowTint } from './config.js';

/**
 * Halftone renderer: one shape per cell, area proportional to tone.
 * Consecutive cells of the same color share one path, so single-color modes
 * fill the whole grid with a single ctx.fill().
 */
export const dotRenderer = {
  id: 'dots',
  name: 'Halftone dots',
  tier: 'free',

  measureCell(ctx, cellPx) {
    return { cw: cellPx, ch: cellPx };
  },

  draw(ctx, grid, dx, dy, cfg, fx) {
    const { n, order, tone, color, hx, hy, cw } = grid;
    const maxR = (cw / 2) * (1 - cfg.gap);
    const shape = cfg.dotShape;
    const rv = fx && fx.reveal;
    const fl = fx && fx.flow;
    const r2 = rv ? rv.r * rv.r : 0;
    let last = null;
    let open = false;
    for (let k = 0; k < n; k++) {
      const i = order[k];
      let r = maxR * Math.sqrt(tone[i]);
      let c = color[i];
      if (fx && fx.tone) {
        // This frame's tone (scene, clicks, trail); the click wave may show another cell's picture
        const j = fx.src ? fx.src[i] : i;
        const t = fx.tone[i];
        if (j !== i || t !== tone[i]) {
          r = maxR * Math.sqrt(t);
          c = grid.inkAt(j, t);
        }
      }
      if (fl) {
        // Color flow: warm cells take the flow color and swell
        const tint = flowTint(fl, i);
        if (tint) {
          c = tint;
          r = Math.max(r, maxR * Math.sqrt(Math.min(1, fl.heat[i]) * 0.8));
        }
      }
      if (rv) {
        const ex = hx[i] - rv.cx;
        const ey = hy[i] - rv.cy;
        const d2 = ex * ex + ey * ey;
        if (d2 > r2) continue;
        const edge = rv.r - Math.sqrt(d2);
        if (edge < rv.band && Math.random() > edge / rv.band) {
          r = maxR;
          c = 'rgba(236,244,255,0.95)';
        }
      }
      if (r < 0.35) continue;
      if (c !== last) {
        if (open) ctx.fill();
        ctx.fillStyle = c;
        ctx.beginPath();
        last = c;
        open = true;
      }
      traceDot(ctx, shape, hx[i] + dx[i], hy[i] + dy[i], r);
    }
    if (open) ctx.fill();
  },
};

function traceDot(ctx, shape, x, y, r) {
  switch (shape) {
    case 'square': {
      const s = r * 0.9;
      ctx.rect(x - s, y - s, s * 2, s * 2);
      break;
    }
    case 'diamond': {
      const s = r * 1.2;
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s, y);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - s, y);
      ctx.closePath();
      break;
    }
    case 'cross': {
      const t = r * 0.5;
      ctx.rect(x - r, y - t / 2, r * 2, t);
      ctx.rect(x - t / 2, y - r, t, r * 2);
      break;
    }
    default:
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
  }
}
