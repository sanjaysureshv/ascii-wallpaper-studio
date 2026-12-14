/**
 * Image sampling: draws the source image once onto a tiny canvas sized to the
 * grid (one pixel per cell) and reads luminance + RGB per cell. This runs only
 * when the image, grid size or tone settings change, never per frame.
 */

let samplerCtx = null;

function getSamplerContext(w, h) {
  if (!samplerCtx) {
    const canvas =
      typeof OffscreenCanvas !== 'undefined'
        ? new OffscreenCanvas(w, h)
        : Object.assign(document.createElement('canvas'), { width: w, height: h });
    samplerCtx = canvas.getContext('2d', { willReadFrequently: true });
  }
  const canvas = samplerCtx.canvas;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return samplerCtx;
}

export function sourceSize(img) {
  return {
    w: img.naturalWidth || img.videoWidth || img.width,
    h: img.naturalHeight || img.videoHeight || img.height,
  };
}

/**
 * Sample `img` into a cols×rows grid, cropping like CSS `object-fit: cover`
 * so the image fills a surface of (cols·cellW) × (rows·cellH).
 */
export function sampleImage(img, cols, rows, cellW, cellH) {
  const { w: srcW, h: srcH } = sourceSize(img);
  const targetAspect = (cols * cellW) / (rows * cellH);
  let sw = srcW;
  let sh = srcW / targetAspect;
  if (sh > srcH) {
    sh = srcH;
    sw = srcH * targetAspect;
  }
  const sx = (srcW - sw) / 2;
  const sy = (srcH - sh) / 2;

  const ctx = getSamplerContext(cols, rows);
  ctx.clearRect(0, 0, cols, rows);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const data = ctx.getImageData(0, 0, cols, rows).data;

  const n = cols * rows;
  const lum = new Float32Array(n);
  const rgb = new Uint8ClampedArray(n * 3);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const a = data[p + 3] / 255; // composite transparent pixels over black
    const r = data[p] * a;
    const g = data[p + 1] * a;
    const b = data[p + 2] * a;
    rgb[i * 3] = r;
    rgb[i * 3 + 1] = g;
    rgb[i * 3 + 2] = b;
    lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  return { cols, rows, lum, rgb };
}
