/**
 * Ink trail: the cursor stirs a small fluid. The pointer drops ink and pushes velocity along its
 * path; each step the ink is carried by the flow (semi-Lagrangian advection), eddies are kept
 * alive by vorticity confinement, the flow is made divergence-free with a few Jacobi passes, and
 * velocity and ink fade. `signal` (0–1) is how strongly each grid point is stirred.
 *
 * Ported from the trail field of asciify-engine (https://github.com/ayangabryl/asciify-engine),
 * MIT License, Copyright (c) Ayan Gabryl. Same constants, so the wake moves the same way.
 *
 * The grid is about 128 points along the longer side. Coordinates passed in are 0–1, y downwards.
 */
export class InkTrail {
  constructor(width, height, span) {
    this.width = width;
    this.height = height;
    this.span = span ?? Math.min(width, height);
    this.previous = null;
    this.peak = 0;
    const n = width * height;
    for (const key of ['signal', 'u', 'v', 'ink', 'a', 'b', 'c', 'pressure', 'pressureNext', 'divergence', 'curl']) {
      this[key] = new Float32Array(n);
    }
  }

  /** Grid size for a surface of w × h: 128 along the longer side. */
  static gridFor(w, h) {
    const aspect = w / h;
    return aspect >= 1
      ? { width: 128, height: Math.max(8, Math.round(128 / aspect)) }
      : { width: Math.max(8, Math.round(128 * aspect)), height: 128 };
  }

  get active() {
    return this.peak > 2e-4;
  }

  clear() {
    for (const key of ['signal', 'u', 'v', 'ink', 'a', 'b', 'c', 'pressure', 'pressureNext', 'divergence', 'curl']) {
      this[key].fill(0);
    }
    this.previous = null;
    this.peak = 0;
  }

  /** The pointer left: the next move starts a new stroke instead of joining the old one. */
  leave() {
    this.previous = null;
  }

  /** Pointer at (x, y) in 0–1 at `time` ms. `radius` (0.1–1) widens the brush. */
  move(x, y, radius, time = performance.now()) {
    if (!Number.isFinite(x + y + radius + time)) return;
    x = Math.max(0, Math.min(1, x));
    y = Math.max(0, Math.min(1, y));
    radius = Math.max(0.1, Math.min(1, radius));
    const prev = this.previous;
    this.previous = { x, y, time };
    if (!prev) return;

    const W = this.width;
    const H = this.height;
    const gx = (x - prev.x) * (W - 1);
    const gy = (y - prev.y) * (H - 1);
    const dist = Math.hypot(gx, gy);
    if (dist < 0.001) return;

    const span = this.span;
    const dt = time > prev.time ? Math.max(1 / 240, (time - prev.time) / 1000) : 1 / 60;
    const speed = Math.min(12, dist / span / dt);
    const fast = 1 - Math.exp(-speed / 2.2); // 0 slow → 1 fast
    const brush = span * (0.022 + 0.075 * radius) * (0.65 + 0.95 * fast); // in grid points
    const steps = Math.min(128, Math.max(1, Math.ceil(dist / (0.4 * brush))));
    const inkPerStep = ((dist / brush) * (0.32 + 0.22 * fast)) / steps;
    const dirX = gx / dist;
    const dirY = gy / dist;
    const perpX = -dirY;
    const perpY = dirX;
    const push = (dist * (2 + 18 * fast)) / steps;

    for (let k = 0; k < steps; k++) {
      const s = (k + 0.5) / steps;
      const px = (prev.x + (x - prev.x) * s) * (W - 1);
      const py = (prev.y + (y - prev.y) * s) * (H - 1);
      const c0 = Math.max(1, Math.floor(px - 3 * brush));
      const c1 = Math.min(W - 2, Math.ceil(px + 3 * brush));
      const r0 = Math.max(1, Math.floor(py - 3 * brush));
      const r1 = Math.min(H - 2, Math.ceil(py + 3 * brush));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const along = ((c - px) * dirX + (r - py) * dirY) / brush;
          const across = ((c - px) * perpX + (r - py) * perpY) / brush;
          const w = Math.exp(-along * along * 0.65 - across * across * 1.7);
          const i = r * W + c;
          this.ink[i] = 1 - (1 - this.ink[i]) * Math.exp(-w * inkPerStep);
          const fwd = 1 - across * across * 0.55;
          const side = along * across * 0.7;
          this.u[i] = clamp80(this.u[i] + (dirX * fwd + perpX * side) * w * push);
          this.v[i] = clamp80(this.v[i] + (dirY * fwd + perpY * side) * w * push);
        }
      }
    }
    this.peak = 1;
  }

  /** Advance the fluid by `seconds` (capped at 50 ms, in steps of at most 1/60 s). */
  step(seconds) {
    if (!this.active || !Number.isFinite(seconds)) return;
    let left = Math.max(0, Math.min(0.05, seconds));
    const W = this.width;
    const H = this.height;
    while (left > 1e-7) {
      const t = Math.min(1 / 60, left);
      left -= t;
      const velFade = Math.exp(-1.9 * t);
      const inkFade = Math.exp(-3.2 * t);

      // Advect velocity and ink back along the flow
      const { u, v, ink, a, b, c } = this;
      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          const sx = Math.max(0.5, Math.min(W - 1.5, x - u[i] * t));
          const sy = Math.max(0.5, Math.min(H - 1.5, y - v[i] * t));
          const ix = sx | 0;
          const iy = sy | 0;
          const fx = sx - ix;
          const fy = sy - iy;
          const j = iy * W + ix;
          const w00 = (1 - fx) * (1 - fy);
          const w10 = fx * (1 - fy);
          const w01 = (1 - fx) * fy;
          const w11 = fx * fy;
          a[i] = (u[j] * w00 + u[j + 1] * w10 + u[j + W] * w01 + u[j + W + 1] * w11) * velFade;
          b[i] = (v[j] * w00 + v[j + 1] * w10 + v[j + W] * w01 + v[j + W + 1] * w11) * velFade;
          c[i] = (ink[j] * w00 + ink[j + 1] * w10 + ink[j + W] * w01 + ink[j + W + 1] * w11) * inkFade;
        }
      }
      [this.u, this.a] = [this.a, this.u];
      [this.v, this.b] = [this.b, this.v];
      [this.ink, this.c] = [this.c, this.ink];

      const U = this.u;
      const V = this.v;
      const curl = this.curl;
      const div = this.divergence;
      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          curl[i] = 0.5 * (V[i + 1] - V[i - 1] - U[i + W] + U[i - W]);
        }
      }
      // Vorticity confinement keeps the eddies turning; speed is not allowed to grow
      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          const gx = Math.abs(curl[i + 1]) - Math.abs(curl[i - 1]);
          const gy = Math.abs(curl[i + W]) - Math.abs(curl[i - W]);
          const len = Math.hypot(gx, gy) + 1e-4;
          const f = curl[i] * t * 10;
          const before = Math.hypot(U[i], V[i]);
          U[i] += (gy / len) * f;
          V[i] -= (gx / len) * f;
          const keep = Math.min(1, before / (Math.hypot(U[i], V[i]) + 1e-6));
          U[i] *= keep;
          V[i] *= keep;
          div[i] = -0.5 * (U[i + 1] - U[i - 1] + V[i + W] - V[i - W]);
        }
      }
      // Pressure: four Jacobi passes
      this.pressure.fill(0);
      for (let it = 0; it < 4; it++) {
        const p = this.pressure;
        const pn = this.pressureNext;
        for (let y = 1; y < H - 1; y++) {
          for (let x = 1; x < W - 1; x++) {
            const i = y * W + x;
            pn[i] = 0.25 * (div[i] + p[i - 1] + p[i + 1] + p[i - W] + p[i + W]);
          }
        }
        [this.pressure, this.pressureNext] = [pn, p];
      }
      // Project, then read out how stirred each point is
      const p = this.pressure;
      const ink2 = this.ink;
      const signal = this.signal;
      let peak = 0;
      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          U[i] = clamp80(U[i] - 0.5 * (p[i + 1] - p[i - 1]));
          V[i] = clamp80(V[i] - 0.5 * (p[i + W] - p[i - W]));
          signal[i] = 1 - Math.exp(-0.06 * Math.hypot(U[i], V[i]) - 0.16 * ink2[i]);
          if (signal[i] > peak) peak = signal[i];
        }
      }
      this.peak = peak;
    }
    if (!this.active) this.clear();
  }

  /** Stir strength (0–1) at (x, y) in 0–1, bilinear. */
  sample(x, y) {
    const W = this.width;
    const H = this.height;
    const gx = Math.max(0.5, Math.min(W - 1.5, x * (W - 1)));
    const gy = Math.max(0.5, Math.min(H - 1.5, y * (H - 1)));
    const ix = gx | 0;
    const iy = gy | 0;
    const fx = gx - ix;
    const fy = gy - iy;
    const s = this.signal;
    const i = iy * W + ix;
    return (s[i] * (1 - fx) + s[i + 1] * fx) * (1 - fy) + (s[i + W] * (1 - fx) + s[i + W + 1] * fx) * fy;
  }
}

function clamp80(x) {
  return x < -80 ? -80 : x > 80 ? 80 : x;
}
