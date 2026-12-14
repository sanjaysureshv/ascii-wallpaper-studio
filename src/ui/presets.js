import { RAMPS } from '../engine/config.js';

/**
 * Presets: complete looks applied over DEFAULT_CONFIG (the Black Hole look).
 * The studio opens on DEFAULT_LOOK, which is not a preset (so no preset is selected at first),
 * and "Reset all settings" returns to it.
 * The template presets after it follow the nine Asciify hero templates (https://asciify.org/templates),
 * applied to your photo: scenes are blended with 'screen', so the photo shows through. Set the Scene
 * blend to 'replace' for the template alone.
 */
/** The opening look, applied over DEFAULT_CONFIG: fine 7 px sans glyphs from the detailed ramp, vivid photo colors, ink trail */
export const DEFAULT_LOOK = { font: 'sans', ramp: RAMPS.detailed, cellSize: 7, colorMode: 'vivid', levels: true, brightness: 0.08 };

export const PRESETS = [
  {
    id: 'black-hole',
    name: 'Black Hole',
    hint: 'Monospace glyphs in the photo’s own colors',
    config: {},
  },
  {
    id: 'dropzone',
    name: 'Asciify Dropzone',
    hint: 'Sans glyphs, vivid photo colors, ink trail',
    config: { font: 'sans', colorMode: 'vivid', levels: true, brightness: 0.08 },
  },
  {
    id: 'halo',
    name: 'Obsidian Halo',
    hint: 'Breathing character corona around a clear middle',
    config: { scene: 'halo', ramp: RAMPS.classic, cellSize: 11, colorMode: 'mono', fg: '#cfcbba', bg: '#0b0b0a' },
  },
  {
    id: 'wrapped',
    name: 'Wrapped Topographic',
    hint: 'Seismic contours pulsing at 116 BPM; click for a shockwave',
    config: { scene: 'topographic', beat: 116, click: 'shock', ramp: RAMPS.classic, colorMode: 'mono', fg: '#e8e2d2', bg: '#0b0b0a' },
  },
  {
    id: 'dune',
    name: 'Editorial Dune',
    hint: '64-level Bayer 8×8 dither of your photo',
    config: { mode: 'bayer', cellSize: 3, colorMode: 'mono', fg: '#e6dcc4', bg: '#15120e', contrast: 1.25, levels: true },
  },
  {
    id: 'wave',
    name: 'Optical Wave',
    hint: 'Click to send a liquid-glass wave through the picture',
    config: { click: 'wave', font: 'sans', colorMode: 'vivid', levels: true, brightness: 0.08 },
  },
  {
    id: 'cyanotype',
    name: 'Cyanotype Plate',
    hint: 'Riemersma dither along a Hilbert curve, Prussian blue',
    config: { mode: 'riemersma', cellSize: 3, colorMode: 'mono', fg: '#eef1ec', bg: '#173b78', levels: true },
  },
  {
    id: 'ember',
    name: 'Ember Horizon',
    hint: 'Bayer tick-screen horizon glow that follows the pointer',
    config: { mode: 'bayer', ditherMark: 'tick', cellSize: 4, scene: 'horizon', colorMode: 'mono', fg: '#ff6a2a', bg: '#0c0705' },
  },
  {
    id: 'caustics',
    name: 'Caustics Atelier',
    hint: 'Light filaments refracting over warm bone',
    config: { scene: 'caustics', ramp: RAMPS.classic, cellSize: 10, colorMode: 'mono', fg: '#2b2620', bg: '#e9e3d6' },
  },
  {
    id: 'contour',
    name: 'Contour Survey',
    hint: 'Slow topographic survey lines',
    config: { scene: 'contour', ramp: RAMPS.classic, colorMode: 'mono', fg: '#cfcbba', bg: '#0b0b0a' },
  },
  {
    id: 'saas',
    name: 'Zero-WebGL SaaS',
    hint: 'Still Bayer 8×8 surface, no animation',
    config: { mode: 'bayer', cellSize: 4, scene: 'gradient', hover: 'none', colorMode: 'mono', fg: '#c9c5b8', bg: '#0b0b0a' },
  },
];

/** Brand palettes from the Asciify templates: ink on ground. */
export const PALETTES = [
  { id: 'obsidian', name: 'Obsidian & Ivory', fg: '#cfcbba', bg: '#0b0b0a' },
  { id: 'bone', name: 'Bone & Ink', fg: '#1f1d1a', bg: '#e9e3d6' },
  { id: 'prussian', name: 'Prussian Cyanotype', fg: '#eef1ec', bg: '#173b78' },
  { id: 'vermilion', name: 'Riso Vermilion', fg: '#e8452c', bg: '#f2ede2' },
  { id: 'brass', name: 'Brushed Brass', fg: '#c9a865', bg: '#0f0d0a' },
];
