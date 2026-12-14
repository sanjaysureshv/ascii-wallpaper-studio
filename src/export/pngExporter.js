import { renderStill } from '../engine/engine.js';
import { downloadBlob, slugify } from './download.js';

export const PNG_PRESETS = [
  { id: '1080p', label: '1920 × 1080 (FHD)', w: 1920, h: 1080 },
  { id: '1440p', label: '2560 × 1440 (QHD)', w: 2560, h: 1440 },
  { id: '4k', label: '3840 × 2160 (4K)', w: 3840, h: 2160 },
  { id: 'ultrawide', label: '3440 × 1440 (Ultrawide)', w: 3440, h: 1440 },
  { id: 'mobile', label: '1080 × 2400 (Phone)', w: 1080, h: 2400 },
];

/** The user's own screen in device pixels: the natural size for a desktop wallpaper. */
export function screenPreset() {
  const dpr = window.devicePixelRatio || 1;
  const { w: sw, h: sh } = screenCss();
  const w = Math.round(sw * dpr);
  const h = Math.round(sh * dpr);
  return { id: 'screen', label: `Your screen (${w} × ${h})`, w, h };
}

/** Screen size in CSS px; a hidden tab can report 0, so fall back to the window. */
function screenCss() {
  return { w: screen.width || window.innerWidth || 1920, h: screen.height || window.innerHeight || 1080 };
}

/**
 * Render a static frame at exactly w×h pixels. Cells scale with the output
 * relative to the user's screen, so the PNG matches the preview.
 */
export async function exportPng(img, config, w, h, name) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ref = screenCss();
  renderStill(canvas, img, config, { refW: ref.w, refH: ref.h });
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png'),
  );
  downloadBlob(blob, `${slugify(name)}-${w}x${h}.png`);
  return blob.size;
}
