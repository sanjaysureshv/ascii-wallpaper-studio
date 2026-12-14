/**
 * The studio's backdrop: Asciify's Shader Zine background (asciify-engine, MIT), drawn behind the
 * studio's panels and preview. The engine lives in vendor/asciify-engine; index.html's import map
 * points `asciify-engine/kit` at it. It is loaded on its own, so if it fails to load the studio
 * still works, just on a plain background.
 *
 * Settings follow the selection made on https://asciify.org/backgrounds, recoloured:
 * Shader Zine · purple → blue → pink ink at 60% opacity · grain finish · lantern hover · ring on
 * click · dark scheme (from <html data-theme="dark">) · glyph marks on a ramp texture · speed 1 ·
 * 10 px cells · dither 0.
 *
 * The engine pauses the field off screen and in hidden tabs, holds one still frame under
 * prefers-reduced-motion, and draws on a 2D canvas where there is no WebGL2.
 */

/**
 * The background's gradient, dark to bright, AMOLED style: the first half is pure black, then only
 * very deep purple, blue and pink in the brightest parts, so most of the screen stays black.
 * Same hues as the UI's glass accents. (2–6 stops.)
 */
export const BACKGROUND_INK = ['#000000', '#000000', '#000000', '#0d0320', '#030a26', '#1f0416'];

let handle = null;
let pending = null;

/** Mount the background once into `host`; `clear` is kept quiet (the field fades out round it). */
export function mountStudioBackground(host, clear) {
  if (handle || pending || !host) return pending;
  pending = import('asciify-engine/kit')
    .then(({ background, shaderZine }) => {
      pending = null;
      if (!host.isConnected) return null; // unmounted while loading
      handle = background(host, {
        preset: shaderZine,
        clear,
        palette: BACKGROUND_INK,
        finish: 'grain',
        cursor: 'lantern',
        tap: 'ring',
        mark: 'glyph',
        texture: 'ramp',
        speed: 1,
        cellSize: 10,
        opacity: 0.6,
        dither: 0,
      });
      host.dataset.state = handle.supported ? 'live' : 'fallback';
      return handle;
    })
    .catch((err) => {
      // Missing or blocked files: keep the plain studio background
      pending = null;
      host.dataset.state = 'failed';
      console.warn('Studio background did not load; using the plain background.', err);
      return null;
    });
  return pending;
}

/** The mounted handle, or null (not mounted, still loading, or failed). */
export function studioBackground() {
  return handle;
}

/** Remove the background and free its GPU context. Safe to call more than once. */
export function destroyStudioBackground() {
  handle?.destroy();
  handle = null;
}
