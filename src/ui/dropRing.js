import { MONO_FONT } from '../engine/config.js';

/**
 * The dropzone border: one even row of light characters around the preview,
 * trimmed to whole cells and centred, so no side doubles or thins.
 * While a file is dragged, the ring lifts, packets of dense characters chase
 * around it and a halo a few cells deep leans in toward the file.
 *
 * Modes: 'idle' (quiet ring), 'over' (lifted, animated), 'hidden' (fades out).
 */
export function createDropRing(canvas, { charset = ' .:-=+*#%@', ink = '#888', radius = 18 } = {}) {
  const ctx = canvas.getContext('2d');
  const CELL = 12;
  const getInk = typeof ink === 'function' ? ink : () => ink;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let light = ['.'];
  let dense = ['#'];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let cw = CELL * 0.6;
  const ch = CELL + 3;
  let perim = []; // ring cells: { x, y, nx, ny } with (nx, ny) pointing inward in cell units
  let mode = 'idle';
  let lift = 0; // 0 = quiet, 1 = fully lifted (drag over)
  let fade = 1; // overall visibility
  let pointer = null;
  let raf = 0;
  let timer = 0;

  function setCharset(ramp) {
    const chars = Array.from(ramp).filter((c) => c.trim());
    if (!chars.length) return;
    light = chars.slice(0, Math.max(1, Math.ceil(chars.length * 0.3)));
    dense = chars.slice(-Math.max(1, Math.ceil(chars.length * 0.3)));
  }

  function outsideRoundedCorner(x, y) {
    const cx = x < radius ? radius : x > w - radius ? w - radius : null;
    const cy = y < radius ? radius : y > h - radius ? h - radius : null;
    if (cx === null || cy === null) return false;
    return Math.hypot(x - cx, y - cy) > radius - Math.min(cw, ch) * 0.5;
  }

  function layout() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.font = `${CELL}px ${MONO_FONT}`;
    cw = ctx.measureText('M').width || CELL * 0.6;
    const cols = Math.floor(w / cw);
    const rows = Math.floor(h / ch);
    const x0 = (w - cols * cw) / 2;
    const y0 = (h - rows * ch) / 2;
    perim = [];
    const add = (c, r, nx, ny) => {
      const x = x0 + (c + 0.5) * cw;
      const y = y0 + (r + 0.5) * ch;
      if (!outsideRoundedCorner(x, y)) perim.push({ x, y, nx, ny });
    };
    if (cols > 2 && rows > 2) {
      for (let c = 0; c < cols; c++) add(c, 0, 0, 1);
      for (let r = 1; r < rows; r++) add(cols - 1, r, -1, 0);
      for (let c = cols - 2; c >= 0; c--) add(c, rows - 1, 0, -1);
      for (let r = rows - 2; r >= 1; r--) add(0, r, 1, 0);
    }
    schedule();
  }

  function draw(now) {
    const t = now / 1000;
    const liftTarget = mode === 'over' ? 1 : 0;
    lift += (liftTarget - lift) * 0.18;
    if (Math.abs(liftTarget - lift) < 0.003) lift = liftTarget;
    const fadeTarget = mode === 'hidden' ? 0 : 1;
    fade += (fadeTarget - fade) * 0.16;
    if (Math.abs(fadeTarget - fade) < 0.01) fade = fadeTarget;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (fade <= 0) return false;

    ctx.font = `${CELL}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = getInk();
    const N = perim.length;

    for (let i = 0; i < N; i++) {
      const p = perim[i];
      let a = (0.26 + 0.44 * lift) * (reduced ? 1 : 0.8 + 0.2 * Math.sin(t * 1.6 + i * 1.3));
      let chr = light[(i * 7 + (reduced ? 0 : (t * 0.8) | 0)) % light.length];
      if (lift > 0.01 && !reduced) {
        // Three packets of dense characters chasing clockwise
        for (let k = 0; k < 3; k++) {
          const head = ((t * 0.22 + k / 3) % 1) * N;
          const d = (head - i + N) % N;
          if (d < 12) {
            const s = (1 - d / 12) * lift;
            if (s > a) {
              a = s;
              chr = dense[Math.min(dense.length - 1, (s * dense.length) | 0)];
            }
          }
        }
      }
      ctx.globalAlpha = a * fade;
      ctx.fillText(chr, p.x, p.y);
    }

    if (lift > 0.01 && pointer) {
      // Halo leaning in on the side nearest the dragged file
      const reach = Math.min(w, h) * 0.5;
      for (let i = 0; i < N; i++) {
        const p = perim[i];
        const k = lift * Math.max(0, 1 - Math.hypot(p.x - pointer.x, p.y - pointer.y) / reach);
        if (k < 0.05) continue;
        for (let depth = 1; depth <= 3; depth++) {
          const s = k * (1 - depth / 4);
          if (s < 0.05) break;
          const pool = s > 0.45 ? dense : light;
          ctx.globalAlpha = s * 0.85 * fade;
          ctx.fillText(pool[(i + depth) % pool.length], p.x + p.nx * cw * depth, p.y + p.ny * ch * depth);
        }
      }
    }
    ctx.globalAlpha = 1;
    return true;
  }

  function tick(now) {
    raf = 0;
    if (!draw(now)) return;
    const settled = lift === (mode === 'over' ? 1 : 0) && fade === 1;
    if (mode === 'idle' && settled) {
      // The quiet ring only shimmers, so a few frames a second is plenty
      if (!reduced) timer = setTimeout(schedule, 120);
    } else {
      schedule();
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  setCharset(charset);
  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(canvas);

  return {
    setMode(next) {
      if (next === mode) return;
      mode = next;
      schedule();
    },
    setPointer(x, y) {
      pointer = x == null ? null : { x, y };
      if (mode === 'over') schedule();
    },
    setCharset(ramp) {
      setCharset(ramp);
      schedule();
    },
    refresh: schedule,
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      resizeObserver.disconnect();
    },
  };
}
