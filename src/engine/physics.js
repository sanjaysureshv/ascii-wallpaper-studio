/**
 * Spring-damped cursor physics. Every cell has an offset (ox, oy) from its
 * home position and a velocity; the pointer pushes / pulls / swirls cells
 * inside its radius and a spring pulls them back home.
 */

const SPRING = 0.06; // pull toward home, per frame
const DAMPING = 0.86; // velocity kept per frame

export function createPhysics(n) {
  return {
    n,
    ox: new Float32Array(n),
    oy: new Float32Array(n),
    vx: new Float32Array(n),
    vy: new Float32Array(n),
  };
}

/**
 * Advance one step. `f` is elapsed time in 60 fps frames (1 = 16.7 ms).
 * Returns the largest cell speed, so the caller can stop the animation
 * loop once everything has settled.
 */
export function stepPhysics(p, grid, pointer, cfg, f) {
  const { cols, rows, cw, ch, x0, y0, hx, hy } = grid;
  const { ox, oy, vx, vy } = p;

  if (pointer.active && cfg.force > 0) {
    const R = cfg.radius * grid.scale;
    const R2 = R * R;
    const strength = cfg.force * 0.03 * R * f;
    const c0 = Math.max(0, Math.floor((pointer.x - R - x0) / cw) - 1);
    const c1 = Math.min(cols - 1, Math.ceil((pointer.x + R - x0) / cw) + 1);
    const r0 = Math.max(0, Math.floor((pointer.y - R - y0) / ch) - 1);
    const r1 = Math.min(rows - 1, Math.ceil((pointer.y + R - y0) / ch) + 1);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const i = r * cols + c;
        const dx = hx[i] + ox[i] - pointer.x;
        const dy = hy[i] + oy[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= R2 || d2 < 1e-4) continue;
        const d = Math.sqrt(d2);
        const t = 1 - d / R;
        const s = t * t * strength;
        const nx = dx / d;
        const ny = dy / d;
        if (cfg.interaction === 'attract') {
          vx[i] -= nx * s;
          vy[i] -= ny * s;
        } else if (cfg.interaction === 'swirl') {
          vx[i] += (-ny * 0.9 + nx * 0.2) * s;
          vy[i] += (nx * 0.9 + ny * 0.2) * s;
        } else {
          vx[i] += nx * s;
          vy[i] += ny * s;
        }
      }
    }
  }

  const damp = Math.pow(DAMPING, f);
  const k = SPRING * f;
  let vmax = 0;
  for (let i = 0; i < p.n; i++) {
    let x = (vx[i] - ox[i] * k) * damp;
    let y = (vy[i] - oy[i] * k) * damp;
    vx[i] = x;
    vy[i] = y;
    ox[i] += x * f;
    oy[i] += y * f;
    if (x < 0) x = -x;
    if (y < 0) y = -y;
    if (x > vmax) vmax = x;
    if (y > vmax) vmax = y;
  }
  return vmax;
}

export function resetPhysics(p) {
  p.ox.fill(0);
  p.oy.fill(0);
  p.vx.fill(0);
  p.vy.fill(0);
}
