/**
 * Interface sounds when you pick an option, made on the fly with Web Audio (no audio files).
 * Two sets: 'bubble' (round, soft pops) and 'glass' (light glassy ticks). Off by default. In each,
 * presets chime, switches rise or fall, everything else taps. Sliders and colour pickers stay
 * silent. The choice ('bubble' | 'glass' | 'off') is remembered in localStorage.
 */
const STORE_KEY = 'studio.sound';
export const SOUND_STYLES = ['bubble', 'glass', 'off'];

let ctx = null;
let master = null;
let style = readStyle();
let lastAt = 0;

function readStyle() {
  const v = localStorage.getItem(STORE_KEY);
  if (v === 'bubble' || v === 'glass' || v === 'off') return v;
  if (v === 'on') return 'bubble'; // the old on/off setting
  return 'off'; // default: silent until the visitor turns sounds on
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** One soft partial: a tone that pings at `freq` (optionally gliding to `to`) and dies away. */
function partial(ac, t, freq, { to = freq, gain = 0.06, decay = 0.09, type = 'sine', delay = 0, glide = 0.8 } = {}) {
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = t + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (to !== freq) osc.frequency.exponentialRampToValueAtTime(to, start + decay * glide);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + decay);
  osc.connect(amp).connect(master);
  osc.start(start);
  osc.stop(start + decay + 0.02);
}

const SETS = {
  // Round water-drop pops: each note drops (or rises) fast in pitch, the way a bubble does
  bubble: {
    tap(ac, t) {
      partial(ac, t, 620, { to: 250, gain: 0.17, decay: 0.075, glide: 0.6 });
      partial(ac, t, 1240, { to: 500, gain: 0.035, decay: 0.05, glide: 0.6 });
    },
    // Preset: two quick bloops, the second higher
    chime(ac, t) {
      partial(ac, t, 380, { to: 640, gain: 0.15, decay: 0.09, glide: 0.5 });
      partial(ac, t, 560, { to: 940, gain: 0.13, decay: 0.12, glide: 0.5, delay: 0.075 });
    },
    on(ac, t) {
      partial(ac, t, 300, { to: 900, gain: 0.15, decay: 0.12, glide: 0.7 });
    },
    off(ac, t) {
      partial(ac, t, 820, { to: 280, gain: 0.14, decay: 0.12, glide: 0.7 });
    },
  },
  // Light glass ticks
  glass: {
    tap(ac, t) {
      partial(ac, t, 1760, { to: 1320, gain: 0.05, decay: 0.07 });
      partial(ac, t, 3520, { gain: 0.012, decay: 0.04 });
    },
    chime(ac, t) {
      partial(ac, t, 1318.5, { gain: 0.045, decay: 0.16 });
      partial(ac, t, 1975.5, { gain: 0.035, decay: 0.22, delay: 0.055 });
      partial(ac, t, 3951, { gain: 0.008, decay: 0.12, delay: 0.055 });
    },
    on(ac, t) {
      partial(ac, t, 880, { to: 1760, gain: 0.05, decay: 0.1, type: 'triangle' });
    },
    off(ac, t) {
      partial(ac, t, 1320, { to: 660, gain: 0.045, decay: 0.1, type: 'triangle' });
    },
  },
};

/** Play one of: 'tap', 'chime', 'on', 'off' in the current style. Quiet when off; rapid repeats are merged. */
export function playSound(name = 'tap', which = style) {
  const set = SETS[which];
  if (!set) return;
  const now = performance.now();
  if (now - lastAt < 35) return;
  lastAt = now;
  const ac = audio();
  if (!ac) return;
  (set[name] || set.tap)(ac, ac.currentTime + 0.005);
}

export function soundStyle() {
  return style;
}

export function setSoundStyle(next) {
  style = SOUND_STYLES.includes(next) ? next : 'bubble';
  localStorage.setItem(STORE_KEY, style);
}

/** Kept for callers that only care about on/off. */
export function soundEnabled() {
  return style !== 'off';
}

/**
 * Listen across the page: presets chime, toggles rise or fall, other buttons and dropdowns tap.
 * Elements marked [data-silent] (and their contents) make no sound.
 */
export function initUiSounds(root = document) {
  root.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest?.('button');
      if (!b || b.disabled || b.closest('[data-silent]')) return;
      playSound(b.closest('#preset-list') ? 'chime' : 'tap');
    },
    true,
  );
  root.addEventListener(
    'change',
    (e) => {
      const el = e.target;
      if (el.closest?.('[data-silent]')) return;
      if (el.type === 'checkbox') playSound(el.checked ? 'on' : 'off');
      else if (el.tagName === 'SELECT') playSound('tap');
    },
    true,
  );
}
