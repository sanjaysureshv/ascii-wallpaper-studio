/**
 * Scenes: animated fields of light, one value (0–1) per cell, blended with the photo.
 *
 * halo, contour, topographic and caustics follow the background scenes of asciify-engine
 * (https://github.com/ayangabryl/asciify-engine, MIT License, Copyright (c) Ayan Gabryl),
 * rewritten for the CPU. GLSL's fwidth() is taken from neighbouring cells, since the field there
 * is also evaluated once per cell. horizon and gradient are this studio's own.
 *
 * Coordinates: p = (uv − 0.5) · (aspect, 1) · scale, with uv.y pointing up, as in the shaders.
 */

function fract(v) {
  return v - Math.floor(v);
}

function hash2(x, y) {
  x = fract(x * 123.34);
  y = fract(y * 456.21);
  const d = x * (x + 45.32) + y * (y + 45.32);
  return fract((x + d) * (y + d));
}

function noise2(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a + (a - b - c + d) * ux) * uy;
}

function fbm2(x, y) {
  let v = 0;
  let a = 0.5;
  for (let i = 0; i < 5; i++) {
    v += a * noise2(x, y);
    x = x * 2.03 + 1.7;
    y = y * 2.03 + 9.2;
    a *= 0.5;
  }
  return v;
}

function smooth(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** |d/dx| + |d/dy| of a per-cell field, like GLSL fwidth(). */
function fwidthAt(f, i, c, r, cols, rows) {
  const dx = c + 1 < cols ? f[i + 1] - f[i] : f[i] - f[i - 1];
  const dy = r + 1 < rows ? f[i + cols] - f[i] : f[i] - f[i - cols];
  return Math.abs(dx) + Math.abs(dy);
}

/** Scratch fields, reused between frames. */
const sceneScratch = { n: 0, a: null, b: null };
function scratch(n) {
  if (sceneScratch.n !== n) {
    sceneScratch.n = n;
    sceneScratch.a = new Float32Array(n);
    sceneScratch.b = new Float32Array(n);
  }
  return sceneScratch;
}

/**
 * Fill `out` with the scene's light for every cell.
 * `time` in seconds, `pointer` { x, y } in 0–1 (y down) or null, `w`/`h` the surface in CSS px.
 */
export function computeScene(out, grid, cfg, time, pointer, w, h, state) {
  const { cols, rows, n, hx, hy } = grid;
  const aspect = w / h;
  const scale = cfg.sceneScale;
  const t = time * cfg.sceneSpeed + 40;
  const P = (i) => [(hx[i] / w - 0.5) * aspect * scale, (0.5 - hy[i] / h) * scale];

  switch (cfg.scene) {
    case 'halo': {
      // A slow breathing corona that frames the middle, its rays turning
      const rx = Math.min(0.46, aspect * 0.4) * scale;
      const ry = Math.min(0.34, (0.36 / Math.max(aspect, 0.01)) * 0.5 + 0.2) * scale;
      const tt = t * 0.07;
      const k = Math.min(rx, ry);
      const breathe = 1 + 0.04 * Math.sin(tt * 3.1);
      const c1 = Math.cos(tt);
      const s1 = Math.sin(tt);
      const c2 = Math.cos(-tt * 1.35);
      const s2 = Math.sin(-tt * 1.35);
      for (let i = 0; i < n; i++) {
        const [px, py] = P(i);
        const ex = px / rx;
        const ey = py / ry;
        const d = Math.hypot(ex, ey);
        const len = d || 1e-5;
        const dx = (ex + 1e-5) / len;
        const dy = ey / len;
        const r1x = c1 * dx - s1 * dy;
        const r1y = s1 * dx + c1 * dy;
        const r2x = c2 * dx - s2 * dy;
        const r2y = s2 * dx + c2 * dy;
        const rays = 0.5 + 0.5 * noise2(r1x * 2.4 + 3.1, r1y * 2.4 + 1.7) * (0.6 + 0.4 * noise2(r2x * 5.2 + 7.3, r2y * 5.2 + 4.9));
        const s = (d - breathe) * k;
        const rim = Math.exp(-((s / 0.03) ** 2));
        const corona = Math.exp(-Math.max(0, s) / (0.1 + 0.08 * rays)) * smooth(-0.04, 0.015, s) * rays * smooth(0.36, 0.12, s);
        out[i] = Math.min(1, rim * (0.55 + 0.45 * rays) + corona * 0.85);
      }
      break;
    }
    case 'contour': {
      // A slow terrain read as survey lines; every fifth is an index line
      const { a: K } = scratch(n);
      const tt = t * 0.02;
      for (let i = 0; i < n; i++) {
        const [px, py] = P(i);
        const qx = px * 1.15 + tt;
        const qy = py * 1.15 - tt * 0.6;
        let e = noise2(qx, qy) * 0.62 + noise2(qx * 2.07 + 3.1, qy * 2.07 + 3.1) * 0.27 + noise2(qx * 4.3 - tt + 7, qy * 4.3 - tt + 7) * 0.11;
        e += 0.08 * Math.sin(tt * 2 + px * 0.8);
        K[i] = e * 13;
      }
      for (let r = 0, i = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, i++) {
          const k = K[i];
          const wd = Math.max(fwidthAt(K, i, c, r, cols, rows), 1e-4);
          const d = Math.abs(fract(k + 0.5) - 0.5) / wd;
          const major = Math.floor(k + 0.5) % 5 === 0 ? 1 : 0;
          out[i] = (1 - smooth(0.35, 1.25 - major * 0.25, d)) * (0.55 + 0.45 * major);
        }
      }
      break;
    }
    case 'topographic': {
      // Domain-warped seismic elevation contours, a heavier index line every fourth
      const { a: E } = scratch(n);
      const tt = t * 0.16;
      for (let i = 0; i < n; i++) {
        const [px, py] = P(i);
        const qx = px * 1.22;
        const qy = py * 1.22;
        const wx = noise2(qx * 0.78 + tt * 0.45 + 11.7, qy * 0.78 - tt * 0.32 + 11.7) * 0.88;
        const wy = noise2(qx * 0.78 - tt * 0.35 + 7.1, qy * 0.78 + tt * 0.42 + 11.7) * 0.88;
        E[i] = Math.max(0, Math.min(1, fbm2(qx + wx, qy + wy) * 1.24 - 0.08));
      }
      for (let r = 0, i = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, i++) {
          const elev = E[i];
          const fw = Math.max(fwidthAt(E, i, c, r, cols, rows), 1e-6);
          const dLine = Math.abs(fract(elev * 8.5 + 0.5) - 0.5) / (fw * 8.5);
          const contour = 1 - smooth(0.3, 1.35, dLine);
          const dIdx = Math.abs(fract(elev * 2.125 + 0.5) - 0.5) / (fw * 2.125);
          const indexLine = 1 - smooth(0.35, 1.45, dIdx);
          const terrace = smooth(0.26, 0.92, elev) * 0.22;
          out[i] = Math.min(1, terrace + contour * 0.54 + indexLine * 0.42);
        }
      }
      break;
    }
    case 'caustics': {
      // Light focused by moving water: two layers of warped waves, filaments along their zero lines
      const { a: A, b: B } = scratch(n);
      const tt = t * 0.12;
      for (let i = 0; i < n; i++) {
        const [px, py] = P(i);
        for (let l = 0; l < 2; l++) {
          const sc = 5.4 + l * 2.4;
          let qx = (l === 0 ? px : 0.8 * px + 0.6 * py) * sc;
          let qy = (l === 0 ? py : -0.6 * px + 0.8 * py) * sc;
          const ox = Math.sin(qy * 0.45 + tt * (1 + l * 0.3)) * 1.3;
          const oy = Math.cos(qx * 0.4 - tt * (0.8 + l * 0.4)) * 1.3;
          qx += ox;
          qy += oy;
          const v = Math.sin(qx + 1.4 * Math.sin(qy * 0.7 + tt)) + Math.sin(qy * 1.1 + 1.2 * Math.sin(qx * 0.8 - tt * 1.3)) * 0.9;
          (l === 0 ? A : B)[i] = v;
        }
      }
      for (let r = 0, i = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, i++) {
          const [px, py] = P(i);
          let a = 0;
          let b = 0;
          for (let l = 0; l < 2; l++) {
            const F = l === 0 ? A : B;
            const v = Math.abs(F[i]);
            const wv = Math.max(fwidthAt(F, i, c, r, cols, rows), 1e-4);
            const line = (1 - smooth(0.2, 1.5, v / wv)) * (l === 0 ? 0.78 : 0.62) + Math.exp(-v / (wv * 5)) * 0.16;
            if (l === 0) a = line;
            else b = line;
          }
          const pulse = 0.85 + 0.15 * Math.sin(tt * 3 + px * 1.7 - py * 1.1);
          const light = Math.max(a, b) + 0.3 * Math.min(a, b);
          out[i] = Math.min(0.78, light * light * pulse); // crossings lift a little, never to a blot
        }
      }
      break;
    }
    case 'horizon': {
      // Ember horizon: a glow rising off a low horizon, brightest under the pointer (followed smoothly)
      const target = pointer ? pointer.x : 0.5 + 0.18 * Math.sin(t * 0.05);
      state.hx = state.hx == null ? target : state.hx + (target - state.hx) * 0.08;
      const horizon = 0.66;
      const shimmer = t * 0.6;
      for (let i = 0; i < n; i++) {
        const x = hx[i] / w;
        const y = hy[i] / h;
        const lateral = Math.exp(-(((x - state.hx) * aspect) ** 2) / 0.18);
        let v;
        if (y <= horizon) {
          const up = (horizon - y) / horizon;
          v = Math.exp(-up / (0.16 + 0.22 * lateral)) * (0.45 + 0.55 * lateral);
          v *= 0.94 + 0.06 * Math.sin(shimmer + x * 9 + y * 4);
        } else {
          v = Math.exp(-(y - horizon) / 0.045) * (0.5 + 0.5 * lateral) * 0.9;
        }
        out[i] = Math.min(1, v);
      }
      break;
    }
    case 'gradient': {
      // A still diagonal gradient, light from the top left
      for (let i = 0; i < n; i++) {
        const x = hx[i] / w;
        const y = hy[i] / h;
        out[i] = smooth(0, 1, 1 - Math.hypot(x * 0.8, y) / 1.15);
      }
      break;
    }
    default:
      out.fill(0);
  }

  // Beat: a quick swell on every beat that decays before the next
  if (cfg.beat > 0) {
    const phase = fract((time * cfg.beat) / 60);
    const pulse = 0.82 + 0.4 * Math.exp(-phase * 7);
    for (let i = 0; i < n; i++) out[i] = Math.min(1, out[i] * pulse);
  }
}
