/**
 * Liquid Metal Button (authored raw WebGL2 + DOM/CSS) as a hover effect on the studio's own
 * "Live wallpaper" button. At rest the button looks exactly as before; while the mouse is over
 * it, the liquid metal is drawn in its place, at the button's size, under the button's own label.
 *
 * The authored document, src/effects/liquid-metal-button/liquid-metal-button.html, is used
 * byte-for-byte: it is fetched as text, its SHA-256 is checked, and it runs in an
 * allow-scripts-only srcdoc iframe so its WebGL context and event listeners stay isolated.
 * Only the host boundary is adapted, by a small style + script appended to the srcdoc:
 *   - the page background is transparent so the studio's glass shows through,
 *   - the pill takes the studio button's height (--h, the authored knob) and width (--bw, as
 *     the authored play variant does), and follows it if the button resizes,
 *   - the authored label and icon are hidden: the studio button's own text sits on top,
 *   - pointer input arrives from the studio by postMessage and is replayed as the same DOM
 *     events the authored handlers already listen for.
 * The studio's real <button> stays the control (focus, keyboard, screen readers, click); the
 * iframe is inert and only draws. It is loaded when the mouse comes into the Export box and
 * removed a few seconds after it leaves (or when offscreen / the tab is hidden), which releases
 * its WebGL context, buffers, listeners and animation loop together. Touch and keyboard use the
 * plain button. If WebGL2 is missing or the source fails its hash, the effect stays off.
 */
const SOURCE_URL = new URL('../effects/liquid-metal-button/liquid-metal-button.html', import.meta.url);
/** First 12 hex digits of the verified source revision. */
export const LIQUID_METAL_SHA256 = '76624e881a3a';

let sourceText = null;

async function loadSource() {
  if (sourceText) return sourceText;
  const res = await fetch(SOURCE_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Liquid Metal source: HTTP ${res.status}`);
  const text = await res.text();
  if (crypto?.subtle) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    const hex = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (!hex.startsWith(LIQUID_METAL_SHA256)) throw new Error(`Liquid Metal source changed (sha256 ${hex.slice(0, 12)})`);
  }
  sourceText = text;
  return text;
}

const sizeCss = ({ w, h }) => `.stage{--h:${h}px;--bw:${w}px}`;

/** The host boundary, appended after the authored document. */
function adapter(size) {
  return `
<style data-host>
  html,body{background:transparent}
  :root{color-scheme:dark}
  .btn .lbl,.btn .ico{visibility:hidden}
</style>
<style data-host id="host-size">${sizeCss(size)}</style>
<script data-host>
(() => {
  const post = (lm) => parent.postMessage({ lm }, '*');
  const btn = document.getElementById('btn');
  const fx = document.getElementById('fx');
  // No WebGL2 (the authored fallback replaced the page) or the renderer threw while starting
  if (!btn || !fx || typeof window.__set !== 'function') { post('failed'); return; }
  btn.tabIndex = -1;                 // the studio's own button is the control
  btn.setAttribute('aria-hidden', 'true');
  fx.addEventListener('webglcontextlost', () => post('lost'));
  const sizeStyle = document.getElementById('host-size');

  const at = (m) => {
    const b = btn.getBoundingClientRect();
    return { clientX: b.left + m.x * b.width, clientY: b.top + m.y * b.height, pointerType: 'mouse', isPrimary: true };
  };
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || typeof e.data.lm !== 'string') return;
    const m = e.data;
    switch (m.lm) {
      case 'enter': btn.dispatchEvent(new PointerEvent('pointerenter', at(m))); break;
      case 'leave': btn.dispatchEvent(new PointerEvent('pointerleave', at(m))); break;
      case 'move':  window.dispatchEvent(new PointerEvent('pointermove', at(m))); break;
      case 'down':  btn.dispatchEvent(new PointerEvent('pointerdown', at(m))); break;
      case 'up':    window.dispatchEvent(new PointerEvent('pointerup', at(m))); break;
      case 'size':  sizeStyle.textContent = String(m.css); break;
    }
  });
  requestAnimationFrame(() => requestAnimationFrame(() => post('ready')));
})();
</script>`;
}

/**
 * Give `button` (inside a positioned slot element) the liquid metal effect on mouse hover.
 * Returns { destroy }.
 */
export function mountLiquidMetal(button, { zone = button.closest('.group') || button.parentElement, idleMs = 4000 } = {}) {
  const slot = button.parentElement;
  let frame = null;
  let ready = false;
  let hot = false;
  let near = false;
  let visible = false;
  let dead = false;
  let idleTimer = 0;
  let last = { x: 0.5, y: 0.5 };
  const send = (msg) => ready && frame?.contentWindow?.postMessage(msg, '*');

  function measure() {
    const w = Math.round(button.offsetWidth);
    const h = Math.round(button.offsetHeight);
    const pad = (900 * h) / 516;
    return { w, h, fw: w + 2 * pad, fh: h + 2 * pad };
  }
  function place(size) {
    frame.style.width = `${size.fw}px`;
    frame.style.height = `${size.fh}px`;
  }

  function showHot() {
    slot.classList.toggle('lm-hot', hot && ready);
  }

  function unmount() {
    clearTimeout(idleTimer);
    if (!frame) return;
    frame.remove(); // releases the iframe's WebGL context, listeners and animation loop
    frame = null;
    ready = false;
    showHot();
  }

  function giveUp(why) {
    dead = true;
    unmount();
    console.warn('Liquid Metal hover effect is off; the plain button stays.', why);
  }

  async function mount() {
    clearTimeout(idleTimer);
    if (frame || dead || !visible || document.hidden) return;
    let text;
    try {
      text = await loadSource();
    } catch (err) {
      return giveUp(err);
    }
    if (frame || dead || !visible || document.hidden || !(near || hot)) return;
    const size = measure();
    frame = document.createElement('iframe');
    frame.className = 'lm-frame';
    frame.title = 'Liquid metal effect';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.inert = true;
    place(size);
    frame.srcdoc = text + adapter(size);
    slot.prepend(frame);
  }

  function scheduleUnmount() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (!near && !hot) unmount(); }, idleMs);
  }

  function onMessage(e) {
    if (!frame || e.source !== frame.contentWindow || !e.data) return;
    const kind = e.data.lm;
    if (kind === 'ready') {
      ready = true;
      if (hot) send({ lm: 'enter', ...last });
      showHot();
    } else if (kind === 'failed') giveUp('WebGL2 is not available');
    else if (kind === 'lost') unmount(); // comes back on the next hover
  }
  window.addEventListener('message', onMessage);

  // Only while on screen and the tab is visible
  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!visible) unmount();
  });
  io.observe(slot);
  const onVisibility = () => { if (document.hidden) unmount(); };
  document.addEventListener('visibilitychange', onVisibility);

  // Keep the metal the button's size
  const ro = new ResizeObserver(() => {
    if (!frame) return;
    const size = measure();
    place(size);
    send({ lm: 'size', css: sizeCss(size) });
  });
  ro.observe(button);

  const rel = (e) => {
    const r = button.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const isMouse = (e) => e.pointerType === 'mouse';
  const on = (el, type, fn, opts) => {
    el.addEventListener(type, fn, opts);
    return () => el.removeEventListener(type, fn, opts);
  };
  const offs = [
    // Load ahead while the mouse is in the Export box, so the hover is instant
    on(zone, 'pointerenter', (e) => { if (isMouse(e)) { near = true; mount(); } }),
    on(zone, 'pointerleave', (e) => { if (isMouse(e)) { near = false; scheduleUnmount(); } }),
    on(button, 'pointerenter', (e) => {
      if (!isMouse(e)) return;
      hot = true;
      last = rel(e);
      mount();
      send({ lm: 'enter', ...last });
      showHot();
    }),
    on(button, 'pointerleave', (e) => {
      if (!isMouse(e)) return;
      hot = false;
      send({ lm: 'leave', ...rel(e) });
      showHot();
    }),
    on(window, 'pointermove', (e) => {
      if (!isMouse(e) || (!hot && !e.buttons)) return;
      last = rel(e);
      send({ lm: 'move', ...last });
    }, { passive: true }),
    on(button, 'pointerdown', (e) => { if (isMouse(e)) send({ lm: 'down', ...rel(e) }); }),
    on(window, 'pointerup', (e) => { if (isMouse(e)) send({ lm: 'up', ...rel(e) }); }),
  ];

  return {
    destroy() {
      dead = true;
      unmount();
      io.disconnect();
      ro.disconnect();
      offs.forEach((off) => off());
      window.removeEventListener('message', onMessage);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
