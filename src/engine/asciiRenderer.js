import { MONO_FONT, SANS_FONT, flowTint } from './config.js';

/** Draws one glyph per cell, picked from the ramp by tone. */
export const asciiRenderer = {
  id: 'ascii',
  name: 'ASCII',
  tier: 'free',

  measureCell(ctx, cellPx, cfg) {
    if (!cfg || cfg.font !== 'mono') {
      // The dropzone look: cellSize is the cell's width, cells are 0.8 as wide as tall, glyphs 80% of the cell
      const ch = cellPx / 0.8;
      return { cw: cellPx, ch, font: `500 ${(ch * 0.8).toFixed(2)}px ${SANS_FONT}` };
    }
    const font = `${cellPx}px ${MONO_FONT}`;
    ctx.save();
    ctx.font = font;
    const w = ctx.measureText('M').width;
    ctx.restore();
    return { cw: w > 0 ? w : cellPx * 0.6, ch: cellPx, font };
  },

  draw(ctx, grid, dx, dy, cfg, fx) {
    const { n, order, tone, glyph, glyphs, blankGlyph, color, hx, hy, cellPx } = grid;
    ctx.font = grid.font || `${cellPx}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const rv = fx && fx.reveal;
    const fl = fx && fx.flow;
    const live = fx && fx.tone; // this frame's tones (scene, clicks, trail), when any effect is on
    const src = fx && fx.src; // which cell's picture each cell shows, when the click wave bends it
    const r2 = rv ? rv.r * rv.r : 0;
    const gl = glyphs.length;
    const dense = Math.min(4, gl - 1);
    let last = null;
    for (let k = 0; k < n; k++) {
      const i = order[k];
      let g = glyph[i];
      let c = color[i];
      if (live) {
        const j = src ? src[i] : i;
        const t = live[i];
        if (j !== i || t !== tone[i]) {
          g = grid.glyphAt(t);
          c = grid.inkAt(j, t);
        }
      }
      if (fl) {
        // Glow: warm cells take the flow color and light up even where the photo is dark
        const tint = flowTint(fl, i);
        if (tint) {
          c = tint;
          const lift = Math.min(gl - 1, Math.round(Math.min(1, fl.heat[i]) * (gl - 1) * 0.8));
          if (lift > g) g = lift;
        }
      }
      if (rv) {
        // Outside the circle: not developed yet. Near its edge: a lit wavefront of dense glyphs.
        const ex = hx[i] - rv.cx;
        const ey = hy[i] - rv.cy;
        const d2 = ex * ex + ey * ey;
        if (d2 > r2) continue;
        const edge = rv.r - Math.sqrt(d2);
        if (edge < rv.band && Math.random() > edge / rv.band) {
          g = gl - 1 - ((Math.random() * dense) | 0);
          c = 'rgba(236,244,255,0.95)';
        }
      }
      if (blankGlyph[g]) continue;
      if (c !== last) {
        ctx.fillStyle = c;
        last = c;
      }
      ctx.fillText(glyphs[g], hx[i] + dx[i], hy[i] + dy[i]);
    }
  },
};
