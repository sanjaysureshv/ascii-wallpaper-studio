import { createEngine } from './engine/engine.js';
import { DEFAULT_CONFIG, normalizeConfig } from './engine/config.js';
import { CONTROL_SCHEMA, buildControls } from './ui/controls.js';
import { PRESETS, DEFAULT_PRESET } from './ui/presets.js';
import { mountStudioBackground, destroyStudioBackground } from './ui/studioBackground.js';
import { mountLiquidMetal } from './ui/liquidMetalButton.js';
import { initUiSounds, playSound, soundStyle, setSoundStyle, SOUND_STYLES } from './ui/sounds.js';
import { createSampleImage } from './ui/sampleImage.js';
import { createDropRing } from './ui/dropRing.js';
import { decodeImageFile, isHeic, isSupportedImage } from './ui/imageLoader.js';
import { readConfigFromHash, writeConfigToHash } from './state/shareLink.js';
import { PNG_PRESETS, screenPreset, exportPng } from './export/pngExporter.js';
import { exportHtml } from './export/htmlExporter.js';

const $ = (sel) => document.querySelector(sel);
const stage = $('#stage');
const frame = $('#frame');
const canvas = $('#preview');
const originalImg = $('#original');
const emptyEl = $('#dz-empty');
const toolsEl = $('#frame-tools');

const MAX_BYTES = 40 * 1024 * 1024;
const DEVELOP_MS = 900;

/** The look the studio opens with and "Reset all settings" returns to. */
const startLook = () => normalizeConfig({ ...DEFAULT_CONFIG, ...PRESETS.find((p) => p.id === DEFAULT_PRESET).config });
// A share link (#c=…) wins; otherwise open on the default preset
let config = /[#&]c=/.test(location.hash) ? readConfigFromHash() : startLook();
let source = null; // the decoded photo (HTMLImageElement or canvas)
let sourceName = '';
let sourceUrl = null; // object URL we own and must revoke
let state = 'empty'; // 'empty' | 'developing' | 'done'
let view = 'ascii'; // 'ascii' | 'original'
let dragging = false;
let developTimer = 0;
let loadToken = 0; // the newest load wins (a slow sample must not replace a photo opened since)

/* ---------- Preview frame: same aspect as the user's screen ---------- */
function fitFrame() {
  const fullscreen = document.fullscreenElement === stage;
  const rect = stage.getBoundingClientRect();
  const padX = fullscreen ? 0 : 48;
  const padY = fullscreen ? 0 : 64;
  const availW = Math.max(50, rect.width - padX);
  const availH = Math.max(50, rect.height - padY);
  const aspect = (screen.width || innerWidth) / (screen.height || innerHeight);
  let w = availW;
  let h = w / aspect;
  if (h > availH) {
    h = availH;
    w = h * aspect;
  }
  frame.style.width = `${Math.floor(w)}px`;
  frame.style.height = `${Math.floor(h)}px`;
}
new ResizeObserver(fitFrame).observe(stage);
fitFrame();

/* ---------- Engine, ring, controls ---------- */
const engine = createEngine(canvas, config);
const ring = createDropRing($('#ring'), {
  charset: config.ramp,
  ink: () => config.fg, // the ring always uses the ink color, even when the photo keeps its own colors
  radius: 18,
});

let hashTimer = 0;
function applyConfig(partial) {
  config = normalizeConfig({ ...config, ...partial });
  engine.setConfig(config);
  controls.refresh(config);
  ring.setCharset(config.ramp);
  markPreset();
  clearTimeout(hashTimer);
  hashTimer = setTimeout(() => writeConfigToHash(config), 250);
}
const controls = buildControls($('#controls'), CONTROL_SCHEMA, config, applyConfig);

/* ---------- Presets: each is a full look over the defaults ---------- */
const presetConfig = (p) => normalizeConfig({ ...DEFAULT_CONFIG, ...p.config });
const sameConfig = (a, b) => Object.keys(DEFAULT_CONFIG).every((k) => a[k] === b[k]);
const presetButtons = PRESETS.map((p) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.role = 'radio';
  b.textContent = p.name;
  b.title = p.hint;
  b.dataset.preset = p.id;
  b.addEventListener('click', () => {
    applyConfig(presetConfig(p));
    if (source) engine.reveal({ duration: DEVELOP_MS });
  });
  $('#preset-list').append(b);
  return b;
});
/** Highlight the preset the current settings match exactly (none once you tweak one). */
function markPreset() {
  for (const b of presetButtons) {
    const on = sameConfig(config, presetConfig(PRESETS.find((p) => p.id === b.dataset.preset)));
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', String(on));
  }
}
markPreset();

/* ---------- Dropzone state ---------- */
function ringMode() {
  if (dragging) return 'over';
  return state === 'empty' ? 'idle' : 'hidden';
}

function setState(next) {
  state = next;
  frame.dataset.state = next;
  emptyEl.hidden = next !== 'empty';
  toolsEl.hidden = next !== 'done';
  $('#file-chip').hidden = next === 'empty';
  ring.setMode(ringMode());
  setView(view);
  updateStatus();
}

function setView(next) {
  view = next;
  $('#view-ascii').classList.toggle('active', view === 'ascii');
  $('#view-original').classList.toggle('active', view === 'original');
  $('#view-ascii').setAttribute('aria-checked', String(view === 'ascii'));
  $('#view-original').setAttribute('aria-checked', String(view === 'original'));
  // The original photo resolves in only after the ASCII develop has played
  originalImg.hidden = !(view === 'original' && state === 'done' && source);
  $('#tool-png').hidden = view === 'original';
}

/** File name without its extension, for export file names. */
const baseName = () => sourceName.replace(/\.[^.]+$/, '') || 'photo';

/** Show a decoded photo: develop it in from `origin` (canvas px), then settle. */
function showImage(img, url, name, origin) {
  if (sourceUrl && sourceUrl !== url) URL.revokeObjectURL(sourceUrl);
  sourceUrl = url.startsWith('blob:') ? url : null;
  source = img;
  sourceName = name;
  $('#file-chip-name').textContent = name;
  originalImg.src = url;
  engine.setImage(img);
  setState('developing');
  engine.reveal({ ...origin, duration: DEVELOP_MS });
  clearTimeout(developTimer);
  developTimer = setTimeout(() => setState('done'), DEVELOP_MS + 60);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  $('#source-name').textContent = `${name} · ${w}×${h}`;
}

async function loadFile(file, origin) {
  if (!file) return;
  if (!isSupportedImage(file)) {
    toast('Drop a PNG, JPG, WebP or HEIC photo');
    return;
  }
  if (file.size > MAX_BYTES) {
    toast('That photo is over 40 MB');
    return;
  }
  // While decoding (HEIC can take a moment) the ring keeps chasing
  const before = state;
  ring.setMode('over');
  if (isHeic(file)) toast('Converting HEIC photo…');
  const token = ++loadToken;
  try {
    const { img, url } = await decodeImageFile(file);
    if (token !== loadToken) return URL.revokeObjectURL(url);
    showImage(img, url, file.name || 'photo', origin);
  } catch (err) {
    toast(err.message || 'Could not read that image');
    setState(before === 'developing' ? 'done' : before);
  }
}

/**
 * The default photo, shown on first load and by the Sample button.
 * The first file that loads wins: drop any picture in as assets/default.jpg to replace it.
 */
const DEFAULT_IMAGES = [
  { url: 'assets/default.jpg', name: 'default.jpg' },
  { url: 'assets/black-hole.png', name: 'black-hole.png' },
];

async function loadSample(origin) {
  const token = ++loadToken;
  for (const { url, name } of DEFAULT_IMAGES) {
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (token !== loadToken) return;
      showImage(img, img.src, name, origin);
      return;
    } catch {
      // missing: try the next one
    }
  }
  // Offline or no assets: fall back to the procedural scene
  if (token !== loadToken) return;
  const sample = createSampleImage();
  showImage(sample, sample.toDataURL('image/jpeg', 0.9), 'sample.jpg', origin);
}

function clearImage() {
  clearTimeout(developTimer);
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = null;
  source = null;
  sourceName = '';
  originalImg.removeAttribute('src');
  engine.setImage(null);
  $('#source-name').textContent = 'No photo yet';
  setState('empty');
}

/* ---------- Input: picker, drag & drop, paste ---------- */
const fileInput = $('#file');
const pick = () => fileInput.click();
fileInput.addEventListener('change', (e) => {
  loadFile(e.target.files[0]);
  e.target.value = '';
});
$('#pick').addEventListener('click', pick);
$('#sample').addEventListener('click', () => loadSample());
$('#tool-upload').addEventListener('click', pick);
emptyEl.addEventListener('click', (e) => {
  if (e.target === emptyEl) pick();
});

function setDragging(on) {
  dragging = on;
  document.body.classList.toggle('dragging', on);
  if (!on) ring.setPointer(null);
  ring.setMode(ringMode());
}

function frameLocal(e) {
  const r = frame.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  return { x, y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
}

let dragDepth = 0;
window.addEventListener('dragenter', (e) => {
  if (![...e.dataTransfer.types].includes('Files')) return;
  dragDepth++;
  setDragging(true);
});
window.addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) setDragging(false);
});
window.addEventListener('dragover', (e) => {
  e.preventDefault();
  const p = frameLocal(e);
  ring.setPointer(p.x, p.y);
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dragDepth = 0;
  setDragging(false);
  const p = frameLocal(e);
  loadFile(e.dataTransfer.files[0], p.inside ? { x: p.x, y: p.y } : undefined);
});
window.addEventListener('paste', (e) => {
  const file = [...(e.clipboardData?.files || [])].find(isSupportedImage);
  if (file) loadFile(file);
});

// Installed as an app: a photo opened with it from Windows (Open with › ASCII Wallpaper Studio)
// arrives here (manifest.webmanifest › file_handlers)
if ('launchQueue' in window) {
  window.launchQueue.setConsumer(async ({ files }) => {
    if (files?.length) loadFile(await files[0].getFile());
  });
}

/* ---------- Status ---------- */
function updateStatus() {
  if (state === 'empty') {
    const sw = screen.width || innerWidth;
    const sh = screen.height || innerHeight;
    $('#status').textContent = `Drop PNG, JPG, WebP or HEIC · previewing your ${sw}×${sh} screen`;
    return;
  }
  const s = engine.getStats();
  const live = config.interactive || config.hover !== 'none';
  const mode = live ? (s.running ? `live · ${s.fps || '…'} fps` : 'live · idle') : 'static';
  $('#status').textContent = `${sourceName} · ${s.cols} × ${s.rows} cells · ${mode}`;
}
setInterval(updateStatus, 500);

/* ---------- Toast ---------- */
let toastTimer = 0;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- Export ---------- */
const pngSelect = $('#png-size');
let pngOptions = [];
function fillPngOptions() {
  const selected = pngSelect.value;
  pngOptions = [screenPreset(), ...PNG_PRESETS];
  pngSelect.replaceChildren(...pngOptions.map((p) => new Option(p.label, p.id)));
  if (selected) pngSelect.value = selected;
}
fillPngOptions();
pngSelect.addEventListener('pointerdown', fillPngOptions);

async function withBusy(button, task) {
  if (!source) {
    toast('Drop a photo first');
    return;
  }
  button.disabled = true;
  try {
    await task();
  } catch (err) {
    console.error(err);
    toast(`Export failed: ${err.message}`);
  } finally {
    button.disabled = false;
  }
}

async function savePng(button) {
  await withBusy(button, async () => {
    const preset = pngOptions.find((p) => p.id === pngSelect.value) || pngOptions[0];
    await exportPng(source, config, preset.w, preset.h, baseName());
    toast(`PNG saved at ${preset.w} × ${preset.h}`);
  });
}

$('#export-html').addEventListener('click', (e) =>
  withBusy(e.currentTarget, async () => {
    const bytes = await exportHtml(source, config, baseName());
    toast(`Live wallpaper saved (${(bytes / 1024).toFixed(0)} KB)`);
  }),
);
$('#export-png').addEventListener('click', (e) => savePng(e.currentTarget));
// Liquid Metal effect on the Live wallpaper button while the mouse is over it
mountLiquidMetal($('#export-html'));
$('#tool-png').addEventListener('click', (e) => savePng(e.currentTarget));
$('#view-ascii').addEventListener('click', () => setView('ascii'));
$('#view-original').addEventListener('click', () => setView('original'));
$('#tool-clear').addEventListener('click', clearImage);

$('#share').addEventListener('click', async () => {
  writeConfigToHash(config);
  try {
    await navigator.clipboard.writeText(location.href);
    toast('Link to these settings copied (the photo is not included)');
  } catch {
    toast('Copy failed: copy the address bar instead');
  }
});

$('#reset').addEventListener('click', () => {
  applyConfig(startLook());
  toast('Back to the Asciify Dropzone preset');
});

/* ---------- Fullscreen + panel ---------- */
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else stage.requestFullscreen?.().catch(() => toast('Fullscreen is not available here'));
}
function toggleDock() {
  document.body.classList.toggle('dock-hidden');
}
$('#fullscreen').addEventListener('click', toggleFullscreen);
$('#dock-toggle').addEventListener('click', toggleDock);
document.addEventListener('fullscreenchange', fitFrame);

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (t instanceof HTMLInputElement && t.type === 'text') return;
  if (t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return;
  const key = e.key.toLowerCase();
  if (key === 'f') toggleFullscreen();
  else if (key === 'h') toggleDock();
});

// Start with the default photo developing in from the centre
setState('empty');
loadSample();

// Click sounds on options; the ♪ button cycles Bubble → Glass → Off (remembered between visits)
initUiSounds();
const soundBtn = $('#sound-toggle');
const SOUND_LABEL = { bubble: '♪ Sound: Bubble', glass: '♪ Sound: Glass', off: '♪ Sound: Off' };
function showSound() {
  soundBtn.textContent = SOUND_LABEL[soundStyle()];
  soundBtn.setAttribute('aria-pressed', String(soundStyle() !== 'off'));
}
soundBtn.addEventListener('click', () => {
  const next = SOUND_STYLES[(SOUND_STYLES.indexOf(soundStyle()) + 1) % SOUND_STYLES.length];
  setSoundStyle(next);
  if (next !== 'off') playSound('chime'); // a sample of the new style
  showSound();
});
showSound();

// Look: Grain (flat terminal, default) or Glass (the earlier liquid-glass theme), remembered
const themeLink = $('#theme-grain');
const themeBtn = $('#theme-toggle');
function showTheme() {
  themeBtn.textContent = themeLink.disabled ? '◐ Theme: Glass' : '◐ Theme: Grain';
}
themeBtn.addEventListener('click', () => {
  themeLink.disabled = !themeLink.disabled;
  localStorage.setItem('studio.theme', themeLink.disabled ? 'glass' : 'grain');
  showTheme();
});
showTheme();

// Asciify Shader Zine behind the studio, kept quiet round the preview. Loads on its own: the
// studio does not wait for it, and works without it.
mountStudioBackground($('#studio-bg'), frame);
// Unmount on leaving the page (bfcache restores call it again)
window.addEventListener('pagehide', destroyStudioBackground);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) mountStudioBackground($('#studio-bg'), frame);
});

// Installable app with offline support (sw.js). Not on the local dev server, where the
// service worker would get in the way of live reload; add ?sw to the URL to test it there.
const localDev = ['localhost', '127.0.0.1'].includes(location.hostname) && !new URLSearchParams(location.search).has('sw');
if ('serviceWorker' in navigator && !localDev) {
  navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Offline mode unavailable:', err));
}

// Star count on the GitHub button (GitHub's public API; cached for the session, hidden when 0 or offline)
(async () => {
  const el = $('#gh-count');
  const show = (n) => { if (n > 0) { el.textContent = n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n); el.hidden = false; } };
  const cached = sessionStorage.getItem('studio.stars');
  if (cached !== null) return show(+cached);
  try {
    const res = await fetch('https://api.github.com/repos/sanjaysureshv/ascii-wallpaper-studio', { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const n = (await res.json()).stargazers_count | 0;
    sessionStorage.setItem('studio.stars', String(n));
    show(n);
  } catch {
    // offline or blocked: the button still works without the number
  }
})();
