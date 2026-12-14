import { W as ShaderHover, F as FieldEffect, X as ShaderTap, m as FieldClearRects, G as GlyphFieldOptions, a as GlyphField, x as FieldScene, n as FieldClearZone } from './glyph-field-DA19r5vM.cjs';
import { C as CHARACTER_SETS } from './characters-BnlFrZyS.cjs';
import { i as ShaderPaletteName, v as KitOptions, K as KitHandle } from './procedural-hero-Be1OzFNh.cjs';

type WrappedStyle = 'topographic' | 'ribbon' | 'zine' | 'arcs' | 'thermal' | 'prism';
type WrappedFinish = 'plain' | 'ascii' | 'bayer' | 'halftone' | 'hybrid' | 'gradient' | 'grain' | 'mercury' | 'prism' | 'foil' | 'silk';
type WrappedPalette = ShaderPaletteName | string[];
interface WrappedFieldOptions extends KitOptions {
    /** Procedural composition: `'topographic'`, `'ribbon'`, `'zine'`, `'arcs'` (mirrored thermal edge arcs), `'thermal'` (diagonal false-color heat ribbons), or `'prism'` (curved thermal spectrum bands). Default `'topographic'`. */
    style?: WrappedStyle;
    /** Surface rendering finish: `'plain'` (transparent Asciify characters on light/dark page), `'ascii'` (full-color HiDPI characters), `'bayer'` (64-level ordered dither), `'halftone'` (45° print dots), `'hybrid'` (liquid ribbons + etched characters), `'gradient'` (smooth silk shader), or `'grain'` (tactile 35mm risograph film grain). Default `'ascii'`. */
    finish?: WrappedFinish;
    /** 5-stop curated palette or custom array of 3–5 CSS hex/rgb stops (ground → midtones → highlight). Default `'wrapped-acid'`. */
    palette?: WrappedPalette;
    /** Character ramp for `'ascii'` and `'hybrid'` finishes: any named `CHARACTER_SETS` key (`'kanji'`, `'katakana'`, `'braille'`, `'blocks'`, `'geometric'`, `'math'`, `'stars'`, `'standard'`, ...) or a custom string (empty → dense). Default `' .·:-=+*#%@'`. */
    charset?: keyof typeof CHARACTER_SETS | (string & {});
    /** Character or dither cell size in CSS pixels (6–28). Default `10`. */
    cellSize?: number;
    /** Animation speed multiplier (0 holds still). Default `1`. */
    speed?: number;
    /** Synthetic musical beat pulse in BPM when no live audio stream is attached (`0` disables). Default `116`. */
    bpm?: number;
    /** Optional live audio source (`HTMLMediaElement`, `MediaStream`, or Web Audio `AnalyserNode`) driving bass/mid/treble reactivity. */
    audio?: HTMLMediaElement | MediaStream | AnalyserNode | null;
    /** Audio / beat reactivity strength (0–1). Default `0.65`. */
    reactivity?: number;
    /** Interactive pointer ripple & click shockwaves. Default `true`. */
    interactive?: boolean;
    /** Optional safe quiet zone behind an overlay headline (`HTMLElement` or `true` for center vignette). Default `false`. */
    clear?: HTMLElement | boolean;
    /** Pause automatically while scrolled off screen. Default `true`. */
    lazy?: boolean;
}
interface WrappedFieldHandle extends KitHandle<WrappedFieldOptions> {
    /** Backing WebGL2 canvas element (when mounted). */
    readonly canvas: HTMLCanvasElement | null;
    /** Fires an expanding seismic shockwave pulse at normalized `[0..1, 0..1]` or container center. */
    pulse(x?: number, y?: number): void;
    /** Feeds external audio energy `(bass, mid, treble)` in `[0..1]` for custom audio pipelines. */
    setAudioLevels(bass: number, mid?: number, treble?: number): void;
}
/** Curated 5-stop Asciify editorial shader palettes (ground → shadow → mid → accent → peak). */
declare const WRAPPED_PALETTES: {
    readonly 'thermal-violet': readonly ["#1a1a1c", "#4d44c4", "#6aa0b0", "#5d851e", "#d2f5ea"];
    readonly 'thermal-lime': readonly ["#1a1a1c", "#357a1c", "#e63c28", "#5e6cff", "#8cf2f6"];
    readonly 'thermal-prism': readonly ["#1a1a1c", "#c9431e", "#269a57", "#2596f3", "#dcf6ff"];
    readonly 'wrapped-hyper': readonly ["#080710", "#4321c8", "#ff2a85", "#1ed760", "#f7ff6b"];
    readonly 'wrapped-sunset': readonly ["#120711", "#991862", "#ff3b30", "#ff9f1c", "#fff4d6"];
    readonly 'wrapped-cyan': readonly ["#050a14", "#16347a", "#00d4ff", "#cdf564", "#f0fff4"];
    readonly 'wrapped-aura': readonly ["#0d0816", "#5e35b1", "#ff5ea8", "#ff9966", "#ffefc4"];
    readonly 'wrapped-acid': readonly ["#07080a", "#1638f5", "#f02997", "#1ed760", "#f4f7ec"];
    readonly 'wrapped-solar': readonly ["#0b090a", "#4c1dff", "#ff4f17", "#ffcb2e", "#fff8e6"];
    readonly aurora: readonly ["#0c1630", "#2563eb", "#8b5cf6", "#c4b5fd", "#e0f2fe"];
    readonly ember: readonly ["#1c0c07", "#c2410c", "#f97316", "#fbbf24", "#fff7ed"];
    readonly cobalt: readonly ["#071326", "#0369a1", "#38bdf8", "#93c5fd", "#f0f9ff"];
    readonly cyanotype: readonly ["#061124", "#10346e", "#2d76d6", "#8ec7fa", "#f0f7ff"];
    readonly 'riso-vermilion': readonly ["#140907", "#7a190e", "#e8481e", "#f5ac6e", "#fcf3e8"];
    readonly phosphor: readonly ["#040906", "#0b381e", "#17a354", "#69ff9f", "#e8fff0"];
    readonly 'editorial-ink': readonly ["#f4f1ea", "#d6cfc2", "#8f887b", "#383530", "#121110"];
    readonly 'wcag-cobalt': readonly ["#0a0b0f", "#0529b2", "#5b92fd", "#e89906", "#fefcfd"];
    readonly 'wcag-amber': readonly ["#0a0b0f", "#4d20c1", "#ae3b11", "#fc9e0b", "#f6fefe"];
    readonly 'wcag-teal': readonly ["#0a0b0f", "#104d81", "#2f9ffa", "#fa950e", "#e9fdfe"];
    readonly 'wcag-paper': readonly ["#f5f2eb", "#8f90fe", "#1c25c2", "#c34808", "#121217"];
};
declare const WRAPPED_STYLES: readonly WrappedStyle[];
declare const WRAPPED_FINISHES: readonly WrappedFinish[];
/**
 * Editorial procedural WebGL2 shader rendered in Asciify ASCII glyphs,
 * 64-level Bayer 8×8 dither, 45° halftone dots, or liquid-contour hybrid — with real-time
 * Web Audio / synthetic BPM beat reactivity and interactive seismic shockwaves.
 */
declare function wrappedField(element: HTMLElement, options?: WrappedFieldOptions): WrappedFieldHandle;
declare const WRAPPED_FIELD_DEFAULTS: {
    style: WrappedStyle;
    finish: WrappedFinish;
    palette: WrappedPalette;
    charset: string;
    cellSize: number;
    speed: number;
    bpm: number;
    audio: WrappedFieldOptions["audio"];
    reactivity: number;
    interactive: boolean;
    clear: HTMLElement | boolean;
    lazy: boolean;
};

/** How a tap answers: `'surface'` a wave that travels over what is drawn, `'ring'` the plain expanding ring. */
type TapStyle = 'surface' | 'ring';

/**
 * `true` follows the pointer with the preset's own response. Every preset also takes any of the field's shader hovers by name
 * (`'gravity'`, `'ripple'`, `'scatter'`, `'liquid-glass'`, `'gold-burnish'`, `'studio-light'`, `'silk-fold'`; see
 * `FIELD_HOVERS`) or one of your own from `defineHover`.
 */
type BackgroundCursor = boolean | 'trail' | 'fluid' | 'lantern' | ShaderHover | FieldEffect;
/** What the GPU presets draw in each cell: characters, or halftone dots sized by the tone. */
type BackgroundMark = 'glyph' | 'dot';
/** How the characters carry the picture: a ramp from empty to dense, or scattered letters lit by the tone. */
type BackgroundTexture = 'ramp' | 'letters';
/** A named ramp from the engine's character sets, `'dots'`, or your own characters from empty to dense. */
type BackgroundCharset = keyof typeof CHARACTER_SETS | 'dots' | (string & {});
/** Optional Web Audio or synthetic BPM driver shared across all 18 background presets (off by default). */
type BackgroundAudio = false | null | HTMLMediaElement | MediaStream | AnalyserNode | {
    bpm: number;
    reactivity?: number;
};
interface BackgroundOptions extends KitOptions {
    /** The background to draw, imported by name: `import { background, aurora } from 'asciify-engine/kit'`. */
    preset: BackgroundPreset;
    /** The ink or multi-stop shader gradient: a CSS colour, `{ light, dark }`, a named `ShaderPaletteName` (`'wrapped-acid'`, `'wrapped-solar'`, `'aurora'`, `'cyanotype'`, ...), or a 2–6 stop hex array. */
    palette?: string | ShaderPaletteName | readonly string[] | {
        light?: string;
        dark?: string;
    };
    /** One ink for both grounds. Same as `ink`. */
    color?: string;
    /** Peaks, heads and signals, for the presets that draw them. Default: the preset's own accent, or one mixed from the ink. */
    accent?: string;
    /** Animation speed, 0–5. Default: the preset's tuned pace (the /backgrounds page's Speed control). */
    speed?: number;
    /** Character size (dot spacing for `halftone`) in CSS pixels. Default: the preset's own. */
    cellSize?: number;
    /** Characters from empty to dense, or a named set (`blocks`, `braille`, `dots`, ...). Default: the preset's own. */
    charset?: BackgroundCharset;
    /**
     * Pointer response. `false` turns it off: the background never reacts to the pointer. `true` keeps the preset's own response;
     * the GPU presets also take a named hover. Default: on for the presets that answer the cursor.
     */
    cursor?: BackgroundCursor;
    /**
     * How a click answers; every preset answers one. `false` turns clicks off and keeps the pointer response (`cursor: false`
     * turns both off). On the scene presets (`halo`, `drift`, `caustics` ...) a click sends one ring through the field, whichever
     * style is named. On the simulations (`shockwave`, `estuary`, `capillary`) `'ring'` is one front with the
     * same timing every time: `shockwave`'s default, a patchy ring of lit letters that opens fast, eases to a stop and breaks
     * into arcs as it fades (`estuary` a round glow, `capillary` a round flood). `'surface'` sends a damped wave over the preset's own field: it
     * slows and bends on dense areas and slips through open ones (`estuary`'s and `capillary`'s default).
     * Any of the field's shader taps by name (`'liquid-glass'`, `'gold-bloom'`, `'ink-drop'`, `'silk-sweep'`, `'glyph-decode'`; see `FIELD_TAPS`) or any `FieldEffect`
     * (from `defineFieldEffect` / `defineHover`) replaces the preset's own answer: the effect reads each press through `tapAt(i)` /
     * `tapWave(...)` and draws it, the same on every preset.
     */
    tap?: TapStyle | false | ShaderTap | FieldEffect;
    /** GPU presets: characters (`'glyph'`) or halftone dots (`'dot'`). Default: the preset's own; a `charset` asks for characters. */
    mark?: BackgroundMark;
    /**
     * How the characters carry the picture, the same choice on every preset. `'ramp'`: a short run from empty to dense
     * (` .:-=+*#`), where a denser character is a brighter spot. `'letters'`: every cell keeps one letter or digit and the tone
     * sets how brightly it shows, a dark screen of type that glows where something happens. Default: the preset's own (`'ramp'`
     * for the scenes, `'letters'` for the simulations). Dots have no texture, and `fluid` keeps its own.
     */
    texture?: BackgroundTexture;
    /**
     * What to keep clear. An element: the field fades out in a soft oval round it. Rects (viewport CSS px), or a function
     * returning them: a text-shaped clear map, where the field quiets only right behind each rect (say every line box of a
     * headline and paragraph, from `Range.getClientRects()`) and keeps flowing round and between them, bending a little away
     * from their edges; taps and the cursor's glow pass behind the text, quieted by the same map. A function is read once per
     * drawn frame and again on scroll, so return the same array until something moves.
     */
    clear?: HTMLElement | false | BackgroundClearRects;
    /** Rects only: CSS px kept fully quiet round each rect. Default 8. */
    clearPadding?: number;
    /** Rects only: CSS px the quiet falls off over. Default 28. */
    clearSoftness?: number;
    /** Rects only: how much of the field goes right behind them, 0–1. Default 0.85. */
    clearStrength?: number;
    /** Canvas opacity, 0–1. Default 1 (`fluid` 0.7). */
    opacity?: number;
    /** Ordered dither, 0–1, for the presets that tone with density. Default 0. */
    dither?: number;
    /** `wordField` only: the word drawn. Default `ASCIIFY`. */
    text?: string;
    /**
     * Where the browser has no hardware graphics, draw the background on a 2D canvas instead, about twelve frames a second: the
     * same scene or simulation, the clear zone, the theme's ink and reduced motion, without the pointer hovers and finishing
     * passes. `false` leaves the element plain there, as before 4.34. A `poster` stands in instead when you give one. Default true.
     */
    cpuFallback?: boolean;
    /** Composable surface finish across every GPU & shader background (`'plain' | 'ascii' | 'hybrid' | 'grain' | 'gradient' | 'bayer' | 'halftone'`). */
    finish?: WrappedFinish;
    /** Optional audio or BPM pulse reactivity (`false` by default — zero unsolicited audio UI or sampling). */
    audio?: BackgroundAudio;
}
/** Content rects to keep clear, in viewport CSS px, or a function that returns them. */
type BackgroundClearRects = FieldClearRects['rects'];
/** The settings a preset draws with, resolved from the options and the preset's defaults. */
interface BackgroundSettings {
    speed: number;
    cellSize: number;
    charset: string | undefined;
    cursor: BackgroundCursor;
    /** The asked-for tap, `false` for no answer to clicks, or undefined for the preset's own default. */
    tap: TapStyle | false | ShaderTap | FieldEffect | undefined;
    mark: BackgroundMark | undefined;
    /** The asked-for texture, or undefined for the preset's own. */
    texture: BackgroundTexture | undefined;
    clear: HTMLElement | false | BackgroundClearRects;
    /** The text-shaped clear map's tuning, when `clear` is rects. */
    clearMap: {
        padding: number;
        softness: number;
        strength: number;
    };
    dither: number;
    accent: string | undefined;
    /** Resolved multi-stop GPU shader gradient ramp when `palette` is a named shader palette or hex array. */
    ramp: string[] | undefined;
    text: string;
    look: GlyphFieldOptions | undefined;
    /** Whether to draw on the CPU where there is no hardware WebGL2. */
    cpuFallback: boolean;
    /** Composable surface finish across every GPU & shader background (`'plain' | 'ascii' | 'hybrid' | 'grain' | 'gradient' | 'bayer' | 'halftone'`). */
    finish: WrappedFinish | undefined;
    /** Optional audio / BPM reactivity driver (false when disabled). */
    audio: BackgroundAudio;
}
/** What `background()` hands a preset when it mounts. Settings and ink are read live, so `update()` needs no remount. */
interface BackgroundContext {
    readonly host: HTMLElement;
    /** The live options, for the GPU presets' lazy mounting, context budget, poster and `globalLook`. */
    readonly kit: {
        current: KitOptions;
    };
    settings(): BackgroundSettings;
    /** The chosen ink token for the ground, or undefined for the preset's own default. */
    ink(dark: boolean): string | undefined;
    reducedMotion(): boolean | undefined;
    /** The preset failed after mounting and has already removed itself. */
    onFail(): void;
}
interface BackgroundRun {
    /** The GPU field for field-driven presets; `null` for the canvas templates and while a preset draws on the CPU. */
    readonly field: GlyphField | null;
    readonly canvas: HTMLCanvasElement;
    /** Re-reads settings and ink, and draws. */
    refresh(): void;
    play(): void;
    pause(): void;
    destroy(): void;
}
/** One background. Each is its own export, so a page pays only for the presets it imports. */
interface BackgroundPreset {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    /** Default character size in CSS pixels. */
    readonly cellSize: number;
    /** Default speed. */
    readonly speed: number;
    /** Whether the preset answers the pointer by default. */
    readonly cursor: boolean;
    readonly opacity?: number;
    /** Mounts under the host's content; null when it cannot draw (no canvas at all, or no WebGL2 with `cpuFallback` off). */
    mount(context: BackgroundContext): BackgroundRun | null;
}
interface BackgroundHandle extends KitHandle<BackgroundOptions> {
    /** The preset on screen. */
    readonly preset: BackgroundPreset;
    /** Cross-fades to another preset, keeping your options. Speed and size return to the new preset's defaults unless you set them. */
    setPreset(preset: BackgroundPreset): void;
}
/** A named set, or your own characters; a custom ramp gains the empty first step the templates expect. */
declare function backgroundCharset(charset: string | undefined): string | undefined;
/**
 * An animated ASCII background under an element's content: any of the /backgrounds presets, drawn the same way as on the site.
 * The curated presets drive the GPU glyph field, so they follow `setGlobalLook`; the deprecated canvas templates draw with a 2D canvas.
 */
declare function background(element: HTMLElement, options: BackgroundOptions): BackgroundHandle;

/**
 * A background as data: plain JSON, so it can live in a CMS field, a design-token file, a feature flag or a database row and
 * be mounted with `mountBackground()` or `<asciify-background>`. Every key but `preset` is optional and falls back to the
 * preset's own tuning.
 */
interface BackgroundConfig {
    /** The preset's id: one of `BACKGROUND_IDS`, or a key of the `presets` you pass for your own. */
    preset: string;
    /** The ink or shader gradient: a CSS colour, `{ light, dark }`, a named shader palette (`'wrapped-solar'`, `'aurora'`, ...), or an array of 2–6 colour stops. */
    palette?: string | string[] | {
        light?: string;
        dark?: string;
    };
    /** Peaks and signals, for the presets that draw them. */
    accent?: string;
    /** Animation speed, 0–5. */
    speed?: number;
    /** Character size in CSS pixels, 3–96. */
    cellSize?: number;
    /** Characters from empty to dense, or a named set (`blocks`, `braille`, `dots`, ...). */
    charset?: string;
    /** The font the characters are set in, as CSS `font-family`. Load it on the page first. Default: the preset's own mono. */
    font?: string;
    /** The font's weight, 100–900. */
    fontWeight?: number;
    /** Pointer response: `false` is off, `true` the preset's own, or a named hover. */
    cursor?: boolean | 'trail' | 'fluid' | 'lantern' | ShaderHover;
    /** How a click answers; `false` turns clicks off. Every preset answers one by default. */
    tap?: 'ring' | 'surface' | ShaderTap | false;
    /** Characters or halftone dots. */
    mark?: 'glyph' | 'dot';
    /** A ramp from empty to dense, or scattered letters lit by the tone. Default: the preset's own. */
    texture?: 'ramp' | 'letters';
    /** Composable surface finish across every GPU & shader background (`'plain' | 'ascii' | 'bayer' | 'halftone' | 'hybrid' | 'gradient' | 'grain' | 'mercury' | 'prism' | 'foil' | 'silk'`). */
    finish?: 'plain' | 'ascii' | 'bayer' | 'halftone' | 'hybrid' | 'gradient' | 'grain' | 'mercury' | 'prism' | 'foil' | 'silk';
    /** Canvas opacity, 0–1. */
    opacity?: number;
    /** Ordered dither, 0–1, for the presets that tone with density. */
    dither?: number;
    /** `wordField` only: the word drawn. */
    text?: string;
    /**
     * What to keep clear, as a CSS selector looked up inside the element first, then in the page. `false` clears nothing but the
     * preset's own quiet zone.
     */
    clear?: string | false;
    /**
     * `'oval'` (default) fades the field in a soft oval round the first match. `'text'` quiets it only right behind each line of
     * text and each control the selector matches, and lets it flow round and between them; the engine measures them and keeps
     * the measurements current as the page scrolls, resizes, loads fonts or changes.
     */
    clearShape?: 'oval' | 'text';
    /** `clearShape: 'text'`: CSS px kept fully quiet round each line. Default 8. */
    clearPadding?: number;
    /** `clearShape: 'text'`: CSS px the quiet falls off over. Default 28. */
    clearSoftness?: number;
    /** `clearShape: 'text'`: how much of the field goes behind the text, 0–1. Default 0.85. */
    clearStrength?: number;
    /** A still image under the field: shown until the first frame, while released off screen, and in its place without WebGL. */
    poster?: string;
    /** Mount only near the viewport and release far from it. Default true. */
    lazy?: boolean;
    /** `true` or `false` overrides the visitor's `prefers-reduced-motion`; leave it out to follow it. */
    reducedMotion?: boolean;
    /** `false` leaves the element plain where there is no hardware graphics; by default the background draws on the CPU there. */
    cpuFallback?: boolean;
    /** Raw glyph-field settings on top, as JSON (`{ "mark": "stipple" }`, `{ "glyphOrder": "text" }`). Values that are not JSON are dropped. */
    look?: Record<string, unknown>;
}
/** What `parseBackgroundConfig` returns: a config safe to mount (or null when there is no usable `preset`), and what it dropped. */
interface ParsedBackgroundConfig {
    config: BackgroundConfig | null;
    /** One line for each key that was dropped or corrected, for a CMS preview or a log. Empty when the input was clean. */
    issues: string[];
}
/** A preset, or a function that loads one (so your own presets can be code-split like the built-ins). */
type BackgroundSource = BackgroundPreset | (() => BackgroundPreset | Promise<BackgroundPreset>);
interface MountBackgroundOptions {
    /** Your own presets by id, beside or over the built-ins: `{ brandWave }` makes `"preset": "brandWave"` work. */
    presets?: Record<string, BackgroundSource>;
    /** Called with what was dropped from a config, each time one is applied with problems. */
    onIssues?: (issues: readonly string[]) => void;
}
interface ConfiguredBackground {
    /**
     * Resolves true once the latest config's preset is loaded and a background is on screen, false when nothing is drawn (an
     * unknown preset with nothing mounted before it, no WebGL2, or destroyed first). Never rejects: a failed background leaves the element's content as it was.
     */
    readonly ready: Promise<boolean>;
    /** The mounted background, for `handle.field.pulse()` and the rest; null until `ready`. */
    readonly handle: BackgroundHandle | null;
    /** The config on screen, normalised: store this, and `set()` it later for the same background. */
    readonly config: BackgroundConfig | null;
    /** What was dropped from the last config applied. */
    readonly issues: readonly string[];
    /**
     * Replaces the whole config (keys left out return to the preset's defaults). A new preset cross-fades in. Takes an object or
     * a JSON string; resolves like `ready`. A config with no usable preset changes nothing: what was on screen stays.
     */
    set(config: unknown): Promise<boolean>;
    play(): void;
    pause(): void;
    /** Removes the background and restores the element. */
    destroy(): void;
}
/** The built-in presets a config can name. Each loads on first use, so a page downloads only the ones it shows. */
declare const BACKGROUND_IDS: readonly string[];
/** Loads a built-in preset by id (for a picker: its `name` and `description` come with it). Rejects for an unknown id. */
declare function loadBackground(id: string): Promise<BackgroundPreset>;
/**
 * Checks a config from anywhere (a CMS, a query string, user input): an object or a JSON string. Wrong types and unknown keys
 * are dropped and listed in `issues`, numbers are clamped to their range, and nothing but data comes through. It never throws.
 * `config` is null only when there is no `preset` to draw.
 */
declare function parseBackgroundConfig(input: unknown): ParsedBackgroundConfig;
/**
 * Mounts a background from a config (see `BackgroundConfig`): the data form of `background()`. The preset's code is fetched
 * on first use, the config is checked with `parseBackgroundConfig` first, and `set()` swaps in another config live. Safe to call
 * during server rendering and without WebGL2: `ready` resolves false and the element is left alone.
 */
declare function mountBackground(element: HTMLElement, config: unknown, options?: MountBackgroundOptions): ConfiguredBackground;

/**
 * `<asciify-background>`: a kit background as an HTML element, for any framework or none (React 19, Vue, Svelte, Astro,
 * Angular, a CMS template, plain HTML). Defined only when asked, with `defineAsciifyBackground()`, so importing does nothing
 * and server rendering is safe: before it is defined, and without WebGL2, it is a plain block holding its children.
 *
 * ```html
 * <asciify-background preset="halo" palette="--brand" speed="0.8" clear="h1" clear-shape="text">
 *   <h1>Ship faster</h1>
 * </asciify-background>
 * ```
 *
 * Every attribute is a `BackgroundConfig` key in kebab case (`cell-size` is `cellSize`); `palette-light` and `palette-dark`
 * set an ink per ground, `look` takes JSON, and `config` takes a whole config as JSON (single attributes win over it). The
 * `config` property sets one as an object and wins over both. The background draws under the element's own children.
 */
interface AsciifyBackgroundElement extends HTMLElement {
    /** A config set as a property, merged over the attributes. Reading it gives what was set, not the attributes. */
    config: Partial<BackgroundConfig> | null;
    /** Your own presets by id, for `preset="yours"`. Set it before the element connects, or it mounts again. */
    presets: Record<string, BackgroundSource> | null;
    /** The mounted background, or null before it mounts and after the element leaves the page. */
    readonly handle: BackgroundHandle | null;
    /** What was dropped from the config on screen. Also sent as an `issues` event (`event.detail`). */
    readonly issues: readonly string[];
    /** Resolves true once the background is on screen, false when it cannot draw. A `ready` event follows a true. */
    readonly ready: Promise<boolean>;
    play(): void;
    pause(): void;
}
/**
 * Registers `<asciify-background>` (or `tag`) with the page's custom elements. Safe to call more than once and where there
 * is no DOM (it returns false there). Returns true once the element is defined.
 */
declare function defineAsciifyBackground(tag?: string): boolean;

type FieldHover = 'trail' | 'fluid' | 'lantern' | ShaderHover | 'none';
interface ScenePreset {
    /** A short id (what a `BackgroundConfig` names), a display name and a one-line description for pickers. */
    id: string;
    name: string;
    description: string;
    /** Default character size in CSS px, default speed (1), whether it answers the pointer (true) and the canvas opacity (1). */
    cellSize: number;
    speed?: number;
    cursor?: boolean;
    opacity?: number;
    /** The field's generated motion: one of `FIELD_SCENES`, or `'none'` when `tune` supplies `effects` or a `source` of your own. */
    scene: FieldScene;
    /** Its own ramp, empty to dense. */
    charset: string;
    /** What it draws by default. Default `glyph`. */
    mark?: BackgroundMark;
    /** The pointer response: one of the field's hovers (`FIELD_HOVERS`) or your own from `defineHover`. */
    hover: FieldHover | FieldEffect;
    /** The quiet zone without a `clear` element; `false` for scenes that keep their own. */
    middle?: FieldClearZone | false;
    /** How far round a `clear` element the field fades. Default 0.3 of the shorter side. */
    feather?: number;
    graphite?: {
        light: string;
        dark: string;
    };
    /** The scene's own tone and pointer settings. */
    tune?: (s: BackgroundSettings, dark: boolean) => GlyphFieldOptions;
    /** Runs beside the field (the pointer drops of `ripple`); returns its cleanup. */
    extra?: (context: BackgroundContext, run: BackgroundRun) => () => void;
}

/**
 * A simulation drawn into a tone grid each frame. The grid is the field's source: one value per source pixel, 0 empty to 1
 * dense. `step` advances it by `dt` seconds (already scaled by speed) and returns whether it is still moving; a simulation
 * that returns false while nothing is happening costs nothing until the pointer wakes it.
 */
interface Simulation {
    /** A new size: rebuild the grids. */
    resize(cols: number, rows: number): void;
    /** Moves the simulation on; returns true while anything still changes. */
    step(dt: number, speed: number): boolean;
    /** Writes tones (0–1) into `out`, cols × rows. */
    render(out: Float32Array): void;
    /** Pointer at a grid position, with its movement since the last event in cells. */
    move?(x: number, y: number, dx: number, dy: number): void;
    /** A click at a grid position; `tap` is the asked-for response (`'surface'` by default). */
    press?(x: number, y: number, tap?: TapStyle): void;
    leave?(): void;
    /**
     * The page's content over the stage, cols × rows, 0 open ground to 1 content (the `clear` rects, grown by the clear map's
     * halo and softened), handed over on each press and then every few frames while `wantsSurface()` holds.
     */
    surface?(mask: Float32Array): void;
    wantsSurface?(): boolean;
}
interface SimSpec {
    id: string;
    name: string;
    description: string;
    cellSize: number;
    speed?: number;
    charset: string;
    opacity?: number;
    /** Default mark when neither `mark` nor `charset` is specified. Default `'glyph'`. */
    mark?: 'glyph' | 'dot';
    /** Grid cells per CSS pixel along the long side, before the cap. Default 1/3. */
    detail?: number;
    create(seed: number): Simulation;
    /** The preset's own tone settings. */
    tune?: (s: BackgroundSettings) => GlyphFieldOptions;
    /** Its default ink per ground. Default the field graphite. */
    graphite?: {
        light: string;
        dark: string;
    };
    /** Optional tone remapping for opaque per-pixel shader finishes (leaves Plain mode untouched). */
    shaderTone?: (v: number) => number;
    /** How far round a `clear` element the field fades, as a share of the shorter side. Default 0.3. */
    feather?: number;
}

/** A simulation you write: the interaction design of a background. See `Simulation` for what it implements. */
type BackgroundSimulation = Simulation;
type Named = {
    id: string;
    name?: string;
    description?: string;
    cellSize?: number;
};
/** A background from one of the field's scenes (or your own `effects` over `scene: 'none'`). */
type SceneBackgroundSpec = Named & Omit<ScenePreset, 'id' | 'name' | 'description' | 'cellSize' | 'hover' | 'scene'> & Partial<Pick<ScenePreset, 'hover' | 'scene'>>;
/** A background from a simulation of your own: it holds state, so it can answer the pointer and clicks however you design. */
type SimulationBackgroundSpec = Named & Omit<SimSpec, 'id' | 'name' | 'description' | 'cellSize' | 'create' | 'charset'> & {
    /** Makes the simulation; `seed` is the same on every visit, so its ambient structure can be too. */
    simulation: (seed: number) => BackgroundSimulation;
    /** Characters from empty to dense, or the letters each cell picks from. Default: letters and digits. */
    charset?: string;
};
/** What `defineBackground` takes. */
type BackgroundSpec = SceneBackgroundSpec | SimulationBackgroundSpec;
/**
 * Your own background preset, built the way the curated ones are. Give it a `scene` (one of the field's, or `'none'` with
 * your own `effects` in `tune`) for motion from a formula, or a `simulation` for motion with memory that answers the pointer
 * and clicks as you design: both kinds take every background option (palette, speed, cellSize, charset, texture, mark,
 * cursor, tap, clear), follow the theme, hold still under reduced motion, pause off screen and draw on the CPU where there
 * is no GPU. The result works wherever a built-in does: `background(el, { preset })`, `setPreset`,
 * `mountBackground(el, config, { presets })` and `<asciify-background>`.
 *
 * ```ts
 * const brandWave = defineBackground({ id: 'brandWave', scene: 'swell', charset: ' .:acme', hover: 'lantern' });
 *
 * const sparks = defineBackground({
 *   id: 'sparks',
 *   simulation: () => {
 *     let cols = 0, rows = 0, heat = new Float32Array(0);
 *     return {
 *       resize(c, r) { cols = c; rows = r; heat = new Float32Array(c * r); },
 *       move(x, y) { heat[Math.floor(y) * cols + Math.floor(x)] = 1; },            // the pointer lights a cell
 *       press(x, y) { for (let i = 0; i < heat.length; i++) heat[i] = Math.max(heat[i], 0.5); },   // a click floods the stage
 *       step(dt) { let live = false; for (let i = 0; i < heat.length; i++) { heat[i] *= 1 - dt * 2; live ||= heat[i] > 0.01; } return live; },
 *       render(out) { out.set(heat); },
 *     };
 *   },
 * });
 * ```
 */
declare function defineBackground(spec: BackgroundSpec): BackgroundPreset;

/**
 * A fine dot grid that swells in slow rolling waves, quiet in the middle; dots rise under the pointer. `cellSize` is the dot
 * spacing. `mark: 'glyph'` or a `charset` writes the waves in characters, and the page's global look does the same.
 */
declare const swell: BackgroundPreset;

/** Characters that drift slowly in broad lobes and stay clear around your content. `mark: 'dot'` draws them as a halftone. */
declare const drift: BackgroundPreset;

/** A word becomes the background, drawn by the GPU with a soft wake. Set it with `text`; `look: { scene: 'orb' }` for the orb. */
declare const wordField: BackgroundPreset;

/** Flowing folds with a soft wake behind the cursor: the original Asciify hero, driven through the GPU field. */
declare const fluid: BackgroundPreset;

/** Light focused by moving water: fine bright lines that fold, part and meet again across the page. */
declare const caustics: BackgroundPreset;

/** Survey lines over a slowly shifting terrain, one character wide at any size, every fifth an index line. */
declare const contour: BackgroundPreset;

/** Still water: drops land here and there and ring outward; the pointer drops its own as it moves. */
declare const ripple: BackgroundPreset;

/** A corona breathes slowly round the middle of the page, shaped to the stage (wide on desktop, tall on a phone); the centre stays empty. */
declare const halo: BackgroundPreset;

/** Two fine ring grids from slowly orbiting centres; where they cross, broad moiré bands open and close. */
declare const interference: BackgroundPreset;

/** Four soft lights on slow paths: a gradient mesh written in characters, the whole ramp from empty to dense. */
declare const mesh: BackgroundPreset;

/** Streaks fall in three depths: far ones fine, faint and slow, near ones rare, bright and quick. */
declare const cascade: BackgroundPreset;

/** Points wander in their own cells, and neighbours close enough are linked by fine lines that come and go. */
declare const constellation: BackgroundPreset;

/** A network of faint veins in letters; the cursor lights the veins it touches and the light runs along them. */
declare const capillary: BackgroundPreset;

/** Smoke-soft currents of letters drifting dim; the cursor stirs them and lights the ones it passes, which fade back. */
declare const estuary: BackgroundPreset;

/** Wind over a field of letters: streaks drift in gusts; a click sends one ring of lit letters out that eases to a stop and breaks up. */
declare const shockwave: BackgroundPreset;

/** Domain-warped topographic elevation contours: native GPU Retina scene that adapts to any theme, palette, charset, mark, finish, and clear zone. */
declare const topographic: BackgroundPreset;

/** Sweeping domain-warped liquid ribbon folds: native GPU Retina scene that adapts to any theme, palette, charset, mark, finish, and clear zone. */
declare const ribbon: BackgroundPreset;

/** Kinetic 45° halftone moiré orbitals: native GPU Retina scene that adapts to any theme, palette, charset, mark, finish, and clear zone. */
declare const zine: BackgroundPreset;

/** Sweeping multi-stop liquid shader ribbons etched with any Asciify character set (ASCII, Kanji, Katakana, Braille, Blocks). */
declare const shaderRibbon: BackgroundPreset;
/** Seismic topographic contour shader in rich editorial palettes across ASCII, Kanji, Braille, Bayer, or film grain. */
declare const shaderTopo: BackgroundPreset;
/** Kinetic orbital shader plates with 45° lithographic halftone, Bayer dither, or character matrices. */
declare const shaderZine: BackgroundPreset;
/** Tactile 35mm analog film grain over sweeping liquid shader folds — ideal for editorial cards, covers, and dark heroes. */
declare const shaderGrain: BackgroundPreset;
/** False-color thermal arcs rising from top and bottom edges over animated 24fps monochrome 35mm film grain. */
declare const shaderArcs: BackgroundPreset;
/** Diagonal false-color heat ribbons sweeping opposite corners over matte darkroom grain, leaving the center clear. */
declare const shaderThermal: BackgroundPreset;
/** Broad curved false-color spectrum crescents over moving 35mm monochrome grain — works in Grain, Hybrid, ASCII, or Kanji. */
declare const shaderPrism: BackgroundPreset;

/**
 * The Studio's 24 render styles as the glyph field draws them: the glyph-like styles are ramps, the halftone is the dot mark,
 * and the tile and print styles are field marks of the same name.
 */
declare const KIT_STYLES: {
    readonly ascii: {
        readonly mark: "glyph";
        readonly charset: " .:-=+*#%@";
    };
    readonly blocks: {
        readonly mark: "glyph";
        readonly charset: " ░▒▓█";
    };
    readonly braille: {
        readonly mark: "glyph";
        readonly charset: " ⠁⠃⠇⡇⣇⣧⣷⣿";
    };
    readonly dots: {
        readonly mark: "dot";
    };
    readonly lines: {
        readonly mark: "glyph";
        readonly charset: " -═╪╬";
    };
    readonly cross: {
        readonly mark: "glyph";
        readonly charset: " ·+xX#";
    };
    readonly diagonal: {
        readonly mark: "glyph";
        readonly charset: " /╱╳";
    };
    readonly diamond: {
        readonly mark: "glyph";
        readonly charset: " ·◇◈◆";
    };
    readonly mixed: {
        readonly mark: "glyph";
        readonly charset: " .:+/◇#@";
    };
    readonly pixel: {
        readonly mark: "pixel";
    };
    readonly mosaic: {
        readonly mark: "mosaic";
    };
    readonly lego: {
        readonly mark: "lego";
    };
    readonly voxel: {
        readonly mark: "voxel";
    };
    readonly disco: {
        readonly mark: "disco";
    };
    readonly dither: {
        readonly mark: "dither";
    };
    readonly hex: {
        readonly mark: "hex";
    };
    readonly led: {
        readonly mark: "led";
    };
    readonly cmyk: {
        readonly mark: "cmyk";
    };
    readonly stipple: {
        readonly mark: "stipple";
    };
    readonly engraving: {
        readonly mark: "engraving";
    };
    readonly crosshatch: {
        readonly mark: "crosshatch";
    };
    readonly woodblock: {
        readonly mark: "woodblock";
    };
    readonly risograph: {
        readonly mark: "risograph";
    };
    readonly pointillism: {
        readonly mark: "pointillism";
    };
};
type KitStyle = keyof typeof KIT_STYLES;
/** The page-wide look `setGlobalLook` lays over every glyph field. */
interface GlobalLook {
    /** Characters for every glyph field that keeps none of letters of its own. Empty keeps each field's own. */
    charset?: string;
    /**
     * One of the Studio's render styles (`KIT_STYLES`): what every such field draws in each cell. A glyph-like style brings its
     * ramp, which `charset` overrides; a tile or print style changes the mark and keeps each field's own charset for its blanks.
     */
    style?: KitStyle;
}
/** Re-skins every glyph field on the page at once; `null` gives each field its own characters back. */
declare function setGlobalLook(next: GlobalLook | null): void;
declare const getGlobalLook: () => GlobalLook | null;
/** Calls `listener` after each `setGlobalLook`. Returns the unsubscribe. */
declare function subscribeGlobalLook(listener: (look: GlobalLook | null) => void): () => void;
/**
 * At most `n` kit fields hold a WebGL context of their own at once (default 12; browsers drop the oldest past about 16).
 * Past it the live field farthest off screen is released first, and shows its poster until it is the nearer one again.
 * Fields drawn through the page's shared context hold none, so they don't count; only fields that fall back to a context
 * of their own (a canvas in another document, a browser without the shared path) do.
 */
declare function setFieldBudget(n: number): void;
declare const getFieldBudget: () => number;

export { ribbon as $, type AsciifyBackgroundElement as A, BACKGROUND_IDS as B, type ConfiguredBackground as C, backgroundCharset as D, capillary as E, cascade as F, type GlobalLook as G, caustics as H, constellation as I, contour as J, defineAsciifyBackground as K, defineBackground as L, type MountBackgroundOptions as M, drift as N, estuary as O, type ParsedBackgroundConfig as P, fluid as Q, getFieldBudget as R, type SceneBackgroundSpec as S, getGlobalLook as T, halo as U, interference as V, WRAPPED_FIELD_DEFAULTS as W, loadBackground as X, mesh as Y, mountBackground as Z, parseBackgroundConfig as _, type BackgroundAudio as a, ripple as a0, setFieldBudget as a1, setGlobalLook as a2, shaderArcs as a3, shaderGrain as a4, shaderPrism as a5, shaderRibbon as a6, shaderThermal as a7, shaderTopo as a8, shaderZine as a9, shockwave as aa, subscribeGlobalLook as ab, swell as ac, topographic as ad, wordField as ae, wrappedField as af, zine as ag, KIT_STYLES as ah, type KitStyle as ai, type BackgroundCharset as b, type BackgroundClearRects as c, type BackgroundConfig as d, type BackgroundContext as e, type BackgroundCursor as f, type BackgroundHandle as g, type BackgroundMark as h, type BackgroundOptions as i, type BackgroundPreset as j, type BackgroundRun as k, type BackgroundSettings as l, type BackgroundSimulation as m, type BackgroundSource as n, type BackgroundSpec as o, type BackgroundTexture as p, type SimulationBackgroundSpec as q, WRAPPED_FINISHES as r, WRAPPED_PALETTES as s, WRAPPED_STYLES as t, type WrappedFieldHandle as u, type WrappedFieldOptions as v, type WrappedFinish as w, type WrappedPalette as x, type WrappedStyle as y, background as z };
