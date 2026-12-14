import { RAMPS, DEFAULT_CONFIG } from '../engine/config.js';
import { PALETTES } from './presets.js';

const pct = (v) => `${Math.round(v * 100)}%`;
const px = (v) => `${v}px`;
const times = (v) => `${Number(v).toFixed(2)}×`;
const signed = (v) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}`;

const isDots = (c) => c.mode === 'dots';
const isAscii = (c) => c.mode === 'ascii';
const isDither = (c) => c.mode === 'bayer' || c.mode === 'riemersma';
const hasScene = (c) => c.scene !== 'none';
const isInteractive = (c) => c.interactive;
const hasTrail = (c) => c.hover === 'trail' || c.hover === 'glow'; // glow is the trail, lit
const hasGlow = (c) => c.hover === 'glow';

/**
 * Declarative control schema. Each item maps to one config key; add a row
 * here and the studio renders, binds and refreshes it automatically.
 */
export const CONTROL_SCHEMA = [
  {
    section: 'Mode & style',
    items: [
      {
        key: 'mode',
        label: 'Render mode',
        type: 'select',
        options: [['ascii', 'ASCII'], ['dots', 'Halftone'], ['bayer', 'Bayer dither'], ['riemersma', 'Riemersma']],
      },
      { key: 'ramp', label: 'Characters', type: 'ramp', presets: RAMPS, showIf: isAscii },
      { key: 'font', label: 'Font', type: 'segmented', options: [['mono', 'Mono'], ['sans', 'Sans']], showIf: isAscii },
      { key: 'ditherMark', label: 'Mark', type: 'segmented', options: [['square', 'Square'], ['tick', 'Tick']], showIf: isDither },
      {
        key: 'dotShape',
        label: 'Dot shape',
        type: 'segmented',
        options: [['circle', '●'], ['square', '■'], ['diamond', '◆'], ['cross', '✚']],
        showIf: isDots,
      },
      { key: 'cellSize', label: 'Cell size', type: 'range', min: 2, max: 40, step: 1, format: px },
      { key: 'gap', label: 'Gap', type: 'range', min: 0, max: 0.8, step: 0.01, format: pct, showIf: isDots },
      { key: 'depth', label: '3D depth', type: 'range', min: 0, max: 1, step: 0.01, format: pct },
    ],
  },
  {
    section: 'Tone & color',
    grow: 3,
    items: [
      { key: 'contrast', label: 'Contrast', type: 'range', min: 0.2, max: 3, step: 0.01, format: times },
      { key: 'brightness', label: 'Brightness', type: 'range', min: -0.5, max: 0.5, step: 0.01, format: signed },
      { key: 'gamma', label: 'Gamma', type: 'range', min: 0.3, max: 3, step: 0.01, format: times },
      { key: 'saturation', label: 'Saturation', type: 'range', min: 0, max: 2, step: 0.01, format: times, showIf: (c) => c.colorMode === 'vivid' },
      { key: 'levels', label: 'Auto levels', type: 'toggle' },
      { key: 'invert', label: 'Invert', type: 'toggle' },
      {
        key: 'colorMode',
        label: 'Color',
        type: 'select',
        options: [['original', 'Photo'], ['vivid', 'Vivid photo'], ['mono', 'Mono ink'], ['duotone', 'Duotone']],
      },
      { key: 'palette', label: 'Palette', type: 'palette', palettes: PALETTES },
      { key: 'fg', label: 'Ink', type: 'color' }, // also colors the dropzone ring
      { key: 'accent', label: 'Shadow ink', type: 'color', showIf: (c) => c.colorMode === 'duotone' },
      { key: 'bg', label: 'Background', type: 'color' },
    ],
  },
  {
    section: 'Interactivity',
    grow: 3,
    items: [
      {
        key: 'hover',
        label: 'Cursor',
        type: 'segmented',
        options: [['trail', 'Trail'], ['glow', 'Glow'], ['none', 'Off']],
      },
      { key: 'trailStrength', label: 'Strength', type: 'range', min: 0.05, max: 1, step: 0.01, format: pct, showIf: hasTrail },
      { key: 'trailRadius', label: 'Width', type: 'range', min: 0.1, max: 1, step: 0.01, format: pct, showIf: hasTrail },
      { key: 'glowBloom', label: 'Bloom', type: 'range', min: 0, max: 2, step: 0.01, format: pct, showIf: hasGlow },
      { key: 'flowColor', label: 'Hot', type: 'color', showIf: hasGlow },
      { key: 'flowTail', label: 'Tail', type: 'color', showIf: hasGlow },
      { key: 'interactive', label: 'Physics (live)', type: 'toggle' },
      {
        key: 'interaction',
        label: 'Cursor',
        type: 'segmented',
        options: [['repel', 'Repel'], ['attract', 'Pull'], ['swirl', 'Swirl']],
        showIf: isInteractive,
      },
      { key: 'radius', label: 'Radius', type: 'range', min: 20, max: 400, step: 1, format: px, showIf: isInteractive },
      { key: 'force', label: 'Force', type: 'range', min: 0, max: 3, step: 0.01, format: times, showIf: isInteractive },
      {
        key: 'ambient',
        label: 'Ambient motion',
        type: 'segmented',
        options: [['none', 'None'], ['wave', 'Wave'], ['orbit', 'Orbit']],
        showIf: isInteractive,
      },
    ],
  },
  {
    section: 'Scene & click',
    target: 'side-right',
    wide: false,
    items: [
      {
        key: 'scene',
        label: 'Scene',
        type: 'select',
        options: [
          ['none', 'None'],
          ['halo', 'Halo corona'],
          ['contour', 'Contour survey'],
          ['topographic', 'Topographic'],
          ['caustics', 'Caustics'],
          ['horizon', 'Ember horizon'],
          ['gradient', 'Gradient (still)'],
        ],
      },
      { key: 'sceneBlend', label: 'Blend', type: 'segmented', options: [['screen', 'Screen'], ['multiply', 'Multiply'], ['replace', 'Replace']], showIf: hasScene },
      { key: 'sceneAmount', label: 'Amount', type: 'range', min: 0, max: 1, step: 0.01, format: pct, showIf: hasScene },
      { key: 'sceneSpeed', label: 'Speed', type: 'range', min: 0, max: 4, step: 0.05, format: times, showIf: hasScene },
      { key: 'sceneScale', label: 'Scale', type: 'range', min: 0.3, max: 3, step: 0.01, format: times, showIf: hasScene },
      { key: 'beat', label: 'Beat', type: 'range', min: 0, max: 180, step: 1, format: (v) => (v ? `${v} BPM` : 'off'), showIf: hasScene },
      { key: 'click', label: 'Click', type: 'segmented', options: [['none', 'Off'], ['wave', 'Wave'], ['shock', 'Shock']] },
    ],
  },
];

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children);
  return node;
}

function createControl(item, onChange) {
  const emit = (value) => onChange({ [item.key]: value });
  const id = `ctl-${item.key}`;

  switch (item.type) {
    case 'range': {
      const out = el('output', { htmlFor: id });
      const input = el('input', { id, type: 'range', min: item.min, max: item.max, step: item.step });
      input.addEventListener('input', () => emit(parseFloat(input.value)));
      input.addEventListener('dblclick', () => emit(parseFloat(input.defaultValue)));
      const root = el('div', { class: 'ctl ctl-range' }, el('label', { htmlFor: id }, item.label), out, input);
      return {
        root,
        set(v) {
          input.value = v;
          out.textContent = item.format ? item.format(v) : v;
        },
      };
    }
    case 'segmented': {
      const buttons = item.options.map(([value, text]) => {
        const b = el('button', { type: 'button', textContent: text, title: value });
        b.dataset.value = value;
        b.addEventListener('click', () => emit(value));
        return b;
      });
      const root = el('div', { class: 'ctl' }, el('span', { class: 'ctl-label' }, item.label), el('div', { class: 'seg' }, ...buttons));
      return {
        root,
        set(v) {
          for (const b of buttons) b.classList.toggle('active', b.dataset.value === v);
        },
      };
    }
    case 'toggle': {
      const input = el('input', { id, type: 'checkbox', class: 'switch' });
      input.addEventListener('change', () => emit(input.checked));
      const root = el('div', { class: 'ctl ctl-inline' }, el('label', { htmlFor: id }, item.label), input);
      return { root, set: (v) => (input.checked = !!v) };
    }
    case 'color': {
      const input = el('input', { id, type: 'color' });
      const code = el('code');
      input.addEventListener('input', () => emit(input.value));
      const root = el('div', { class: 'ctl ctl-inline' }, el('label', { htmlFor: id }, item.label), el('span', { class: 'color' }, code, input));
      return {
        root,
        set(v) {
          input.value = v;
          code.textContent = v;
        },
      };
    }
    case 'select': {
      const select = el('select', { id });
      for (const [value, text] of item.options) select.append(el('option', { value, textContent: text }));
      select.addEventListener('change', () => emit(select.value));
      const root = el('div', { class: 'ctl' }, el('label', { htmlFor: id }, item.label), select);
      return { root, set: (v) => (select.value = v) };
    }
    case 'palette': {
      // Sets ink and ground together; shows "custom" when they match no palette
      const select = el('select', { id: 'ctl-palette' });
      select.append(el('option', { value: '', textContent: 'custom' }));
      for (const p of item.palettes) select.append(el('option', { value: p.id, textContent: p.name }));
      select.addEventListener('change', () => {
        const p = item.palettes.find((x) => x.id === select.value);
        if (p) onChange({ fg: p.fg, bg: p.bg, colorMode: 'mono' });
      });
      const root = el('div', { class: 'ctl' }, el('label', { htmlFor: 'ctl-palette' }, item.label), select);
      return {
        root,
        setAll(cfg) {
          const p = item.palettes.find((x) => x.fg === cfg.fg && x.bg === cfg.bg);
          select.value = p ? p.id : '';
        },
        set() {},
      };
    }
    case 'ramp': {
      const select = el('select', { id: `${id}-preset`, 'aria-label': 'Character preset' });
      for (const [name, ramp] of Object.entries(item.presets)) select.append(el('option', { value: ramp, textContent: name }));
      select.append(el('option', { value: '', textContent: 'custom' }));
      const text = el('input', { id, type: 'text', spellcheck: false, placeholder: 'dark → bright' });
      select.addEventListener('change', () => select.value && emit(select.value));
      text.addEventListener('input', () => text.value.length && emit(text.value));
      const root = el('div', { class: 'ctl' }, el('label', { htmlFor: id }, item.label), el('div', { class: 'ramp' }, select, text));
      return {
        root,
        set(v) {
          if (document.activeElement !== text) text.value = v;
          const match = Object.values(item.presets).includes(v);
          select.value = match ? v : '';
        },
      };
    }
    default:
      throw new Error(`Unknown control type: ${item.type}`);
  }
}

/** Render the schema into `root`. Returns { refresh(config) } to sync values + visibility. */
export function buildControls(root, schema, config, onChange) {
  const bindings = [];
  for (const group of schema) {
    // Groups with many controls lay out in two columns inside the bottom bar
    const cls = (group.wide ?? group.items.length > 4) ? 'group wide' : 'group';
    const details = el('details', { class: cls, open: true }, el('summary', {}, group.section));
    if (group.grow) details.style.flexGrow = group.grow; // share of the bottom bar's width
    // Side-column groups lay their controls out in a grid, which needs a plain wrapper
    const body = group.target ? details.appendChild(el('div', { class: 'group-body' })) : details;
    for (const item of group.items) {
      const control = createControl(item, onChange);
      body.append(control.root);
      bindings.push({ item, ...control });
    }
    // A group can live outside the bottom bar, e.g. in a side column beside the preview
    ((group.target && document.getElementById(group.target)) || root).append(details);
  }

  function refresh(cfg) {
    for (const b of bindings) {
      if (b.setAll) b.setAll(cfg);
      else b.set(cfg[b.item.key]);
      b.root.hidden = b.item.showIf ? !b.item.showIf(cfg) : false;
    }
  }
  // Remember defaults so double-clicking a slider resets it.
  for (const b of bindings) {
    const input = b.root.querySelector('input[type=range]');
    if (input) input.defaultValue = String(DEFAULT_CONFIG[b.item.key]);
  }
  refresh(config);
  return { refresh };
}
