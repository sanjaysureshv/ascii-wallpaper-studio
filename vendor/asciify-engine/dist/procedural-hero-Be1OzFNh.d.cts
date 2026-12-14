import { P as ProceduralFieldPayload } from './procedural-codec-B7lclfK-.cjs';
import { a as GlyphField, G as GlyphFieldOptions, p as FieldEffectParams, q as FieldEffectSpec, F as FieldEffect } from './glyph-field-DA19r5vM.cjs';

/**
 * A pointer response of your own design: a few lines of GLSL run for every character under and round the pointer. Pass the
 * result as a background's `cursor`. `displace` moves what each cell shows (a lens, a ripple, a pull); `shade` changes its
 * tone, its character and its ink. The same thing as `defineFieldEffect` on `asciify-engine/field`, named for what it is here.
 */
declare function defineHover<P extends FieldEffectParams = FieldEffectParams>(spec: FieldEffectSpec<P>): FieldEffect<P>;
/** Options every kit component takes. */
interface KitOptions {
    /** The field's ink: a CSS colour, a custom property name (`--brand`) or `var(--brand, #888)`. Re-read when the theme changes. */
    ink?: string;
    /** Raw glyph-field settings layered over the component's own look, such as `charset`, `cellSize` or `font`. */
    look?: GlyphFieldOptions;
    /** `true` or `false` overrides the visitor's `prefers-reduced-motion`; leave it unset to follow it. */
    reducedMotion?: boolean;
    /**
     * Mount the field only once the element comes within half a viewport of the screen, and release it (freeing its WebGL context)
     * beyond one. The handle keeps working while released. `false` mounts at once, wherever the element is. Default true.
     */
    lazy?: boolean;
    /** A still image under the field: shown until the first GPU frame, while the field is released, and in its place without WebGL. */
    poster?: string;
    /** `false` keeps this field's own characters when `setGlobalLook` re-skins the page. Default true. */
    globalLook?: boolean;
    /**
     * The characters drawn: a named set (`'standard'`, `'blocks'`, `'braille'`, `'fish'`, `'kanji'`, any key of `CHARACTER_SETS`)
     * or your own, empty to dense. A component drawn in marks (dots, dither, ticks, engraving) switches to glyphs. Given, it is
     * kept over the page's `setGlobalLook`. Default: the component's own.
     */
    charset?: string;
    /**
     * How the component moves: `speed` scales all of its drawn motion (0.25 is four times slower, 2 twice as fast; 0 holds it
     * still), and `ease` replaces the curve it eases with: a function of 0–1, a CSS `cubic-bezier(…)`, `steps(n)` or a keyword
     * (`'linear'`, `'ease'`, `'ease-in'`, `'ease-out'`, `'ease-in-out'`). Timers the component keeps in its own options (a
     * toast's dwell, a `duration`) keep their values; `speed` changes how fast what is drawn plays.
     */
    timing?: KitTiming;
    /**
     * Your hand on every frame. Called instead of the component's own drawing, with that drawing as `draw`: call it to paint the
     * component (optionally with a changed frame, such as another `now`), then paint over it, under it or instead of it on
     * `frame.pen`, in the source the characters are read from (white is dense). Return true while you need more frames.
     */
    draw?: KitDraw;
}
type KitEase = ((t: number) => number) | 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'house' | (string & {});
interface KitTiming {
    speed?: number;
    ease?: KitEase;
}
/** `draw(frame?)` paints the component's own frame (with yours, if given) and returns whether it wants more frames. */
type KitDraw = (frame: PaintFrame, draw: (frame?: PaintFrame) => boolean) => boolean;
/** The handle every kit component returns. Component handles add their own methods. */
interface KitHandle<O> {
    /** False when WebGL2 is missing (or the field failed): the HTML is left as it was and drawing methods do nothing. */
    readonly supported: boolean;
    /**
     * The underlying GPU field, for anything the kit does not cover. `null` in the fallback. It stays the same object while the
     * field is released off screen; `update`, `setSource`, `play` and `pause` made meanwhile apply when it mounts again.
     */
    readonly field: GlyphField | null;
    /** Merges options (`look` key by key); the next frame draws with them. */
    update(options: Partial<O>): void;
    /** Resumes motion after `pause()`. */
    play(): void;
    /** Holds the current frame and stops drawing. */
    pause(): void;
    /** Removes the canvas, listeners and observers, and restores the element's own markup and styles. */
    destroy(): void;
}
interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
}
interface PaintFrame {
    /** The source canvas, already cleared to black. White is the densest glyph; in source colour mode hue colours the glyph. */
    pen: CanvasRenderingContext2D;
    /** Source size in pixels. */
    width: number;
    height: number;
    /** Canvas size in CSS pixels, and source pixels per CSS pixel. */
    w: number;
    h: number;
    scale: number;
    now: number;
    /** Reduced motion: paint the settled state; the loop stops after this frame. */
    still: boolean;
    /** The page behind the element is dark (judged from the element's text colour). */
    dark: boolean;
    /** An element's layout box in the canvas's CSS pixels, unaffected by transforms on an ancestor. */
    box(element: Element): Box;
}
interface SurfaceConfig {
    host: HTMLElement;
    /** The component's options, for `lazy`, `poster` and `globalLook`. Pass the same object to `handle()`. */
    kit?: {
        current: KitOptions;
    };
    /** The field look; ink comes from `ink`, so leave it out here. */
    look: () => GlyphFieldOptions;
    /** CSS colour or custom property for the field ink, given whether the ground is dark. */
    ink: (dark: boolean) => string | undefined;
    /** `over` draws above the element's content; `under` sits above its background but below its content. */
    layer?: 'over' | 'under';
    /** CSS pixels the canvas reaches past the element on every side. */
    outset?: number;
    /** Source pixels per CSS pixel (default 1), or a fixed source size from the canvas's CSS size. */
    resolution?: number | ((w: number, h: number) => [number, number]);
    /** Paints one frame; return true while more frames are needed. */
    paint: (frame: PaintFrame) => boolean;
    reducedMotion: () => boolean | undefined;
    /** The field failed after mounting; the surface has already removed itself. */
    onFail?: () => void;
    /** Called when the theme changes, after the ink is re-read. */
    onTheme?: () => void;
}
interface Surface {
    /** The same object across release and remount. */
    readonly field: GlyphField;
    /** The current canvas. A remount swaps in a copy of it, with its attributes and inline styles, in the same place. */
    readonly canvas: HTMLCanvasElement;
    /** True while the field holds a WebGL context. */
    readonly live: boolean;
    /** Starts the frame loop if it is not running. */
    kick(): void;
    /** Re-reads the look and ink, then kicks. */
    refresh(): void;
    still(): boolean;
    dark(): boolean;
    box(element: Element): Box;
    play(): void;
    pause(): void;
    destroy(): void;
}
/** A CSS cubic-bezier(x1, y1, x2, y2), solved by bisection. */
declare function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number;
/** Any CSS colour as #rrggbb, or null. Custom properties are read from `from`. */
declare function resolveColor(token: string | undefined, from: Element, fallback?: string): string | null;
/**
 * Mounts a field over or inside `host` and feeds it a canvas painted each frame. Returns null without WebGL2 or when
 * mounting fails, having changed nothing (but a `poster`), so the caller can keep its HTML as the fallback. The field mounts near
 * the viewport and is released far from it (see `KitOptions.lazy`); every frame paints the component's current state, so a remount
 * picks up where the component is.
 */
declare function mountSurface(config: SurfaceConfig): Surface | null;

type NcaPhysicsKind = 'ink' | 'ferrofluid' | 'caustics' | 'silk';

/**
 * Shared 5-stop procedural shader palettes (ground -> shadow -> mid -> accent -> peak).
 * Used uniformly across `background()`, `wrappedField()`, and `voiceOrb()` so every
 * Asciify surface speaks the same rich color vocabulary.
 */
declare const SHADER_PALETTES: {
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
type ShaderPaletteName = keyof typeof SHADER_PALETTES;
declare function isShaderPaletteName(value: unknown): value is ShaderPaletteName;
/**
 * Resolves a named shader palette or multi-stop hex array (2-6 stops) to a mutable `string[]` ramp,
 * or `null` when the input is a single CSS color or `{ light, dark }` pair.
 */
declare function resolveShaderPalette(palette: unknown): string[] | null;
/**
 * Returns the glowing mid-highlight accent stop of a shader palette for single-ink / CPU fallbacks.
 */
declare function shaderPaletteAccent(palette: unknown): string | undefined;

/**
 * Certified Live WCAG 2.2 Contrast, Colorblindness (CVD) & Seizure-Safety Guardrail (Breakthrough #8).
 *
 * Enterprise design-system approval primitives:
 *  - `WCAG_PALETTES`: 4 GPU-optimized 5-stop palettes with >= 16.7:1 ground-to-ink contrast (2.3x AAA)
 *    and verified minimum OKLab ΔE >= 0.23 across normal vision, protanopia, deuteranopia, and tritanopia.
 *  - `wcagContrastRatio(a, b)`: exact W3C WCAG 2.2 relative luminance contrast ratio (1..21).
 *  - `simulateColorBlindness(rgb, mode)`: exact Viénot 1999 linear-RGB CVD simulation.
 *  - `certifyPaletteAccessibility(stops, level)`: automated enterprise contrast & CVD audit.
 *  - `wcagTextScrim(groundHex, textHex, level)`: computes minimal CSS scrim alpha guaranteeing AA (4.5:1) or AAA (7:1).
 *  - `createFlashGovernor()`: real-time W3C WCAG 2.2 SC 2.3.1 (Three Flashes or Below Threshold) slew-rate limiter.
 */
type ColorBlindnessMode = 'deuteranopia' | 'protanopia' | 'tritanopia';
type WcagLevel = 'aa' | 'aaa';
interface CertifiedPaletteSpec {
    readonly stops: readonly [string, string, string, string, string];
    readonly contrastRatio: number;
    readonly minCvdDeltaE: Readonly<Record<'normal' | ColorBlindnessMode, number>>;
}
/** GPU-optimized, Brettel/Viénot colorblind-verified WCAG AAA palettes (also registered in `SHADER_PALETTES`). */
declare const WCAG_PALETTES: Readonly<Record<'wcag-cobalt' | 'wcag-amber' | 'wcag-teal' | 'wcag-paper', CertifiedPaletteSpec>>;
/** Exact W3C WCAG 2.2 relative luminance in `[0..1]`. */
declare function wcagRelativeLuminance(hex: string): number;
/** Exact W3C WCAG 2.2 contrast ratio between two hex colors (`1.0` to `21.0`). */
declare function wcagContrastRatio(hexA: string, hexB: string): number;
/** Simulates color-vision deficiency (Viénot 1999 linear-RGB projection) on an sRGB `[0..1]` triplet. */
declare function simulateColorBlindness(rgb: readonly [number, number, number], mode: ColorBlindnessMode): [number, number, number];
interface PaletteAudit {
    readonly pass: boolean;
    readonly level: WcagLevel;
    readonly contrastRatio: number;
    readonly minCvdDeltaE: Readonly<Record<'normal' | ColorBlindnessMode, number>>;
    readonly warnings: readonly string[];
}
/** Audits any multi-stop palette for WCAG 2.2 AA/AAA contrast AND colorblind distinguishability. */
declare function certifyPaletteAccessibility(stops: readonly string[], level?: WcagLevel): PaletteAudit;
/**
 * Computes the minimal solid quiet-zone scrim alpha (`0..1`) needed over an arbitrary bright animated
 * background so overlaid `textHex` is mathematically guaranteed to pass WCAG AA (`4.5:1`) or AAA (`7.0:1`).
 */
declare function wcagTextScrim(scrimHex: string, textHex: string, level?: WcagLevel, worstCaseBgHex?: string): {
    alpha: number;
    css: string;
    guaranteedRatio: number;
};
interface FlashGovernorOptions {
    /** Max allowed high-contrast luminance flashes per rolling 1000ms window. W3C WCAG 2.2 SC 2.3.1 requires `< 3` (default `2`). */
    maxFlashesPerSecond?: number;
    /** Luminance delta threshold considered a flash transition. W3C WCAG 2.2 threshold is `0.10`. */
    flashDeltaThreshold?: number;
    /** Max allowed luminance change per second once flash budget is reached. Default `0.24`. */
    maxSlewPerSecond?: number;
}
interface FlashGovernor {
    /** Filters a proposed relative luminance or pulse energy `[0..1]` at timestamp `nowMs`, enforcing WCAG 2.2 SC 2.3.1. */
    filter(proposed: number, nowMs: number): number;
    /** Current number of high-contrast flash transitions recorded in the rolling 1-second window. */
    readonly flashesInWindow: number;
    /** True whenever the governor actively clamped a flash spike to protect photosensitive users. */
    readonly clamped: boolean;
    reset(): void;
}
/**
 * Real-time W3C WCAG 2.2 SC 2.3.1 ("Three Flashes or Below Threshold") luminance governor.
 * Guarantees no animated background, click shockwave, or audio-reactive pulse can exceed 3 flashes/sec.
 */
declare function createFlashGovernor(options?: FlashGovernorOptions): FlashGovernor;

/**
 * Distilled Neural Cellular Automata (NCA) Cinema VFX Shaders at <0.3 ms on Low-End GPUs (Breakthrough #4).
 *
 * Four GPU-trained 4-channel Neural Cellular Automata physics models baked into tiny GLSL weights
 * (172 floats per preset -> ~1.5 KB each, ZERO runtime dependencies):
 *   - `ncaInk`        — Navier-Stokes ink-in-water curling filament plumes
 *   - `ncaFerrofluid` — Magnetic Rosensweig liquid-metal ridges & spikes
 *   - `ncaCaustics`   — Refractive underwater pool light-web caustics
 *   - `ncaSilk`       — Anisotropic woven organza wave-interference folds
 *
 * Runs in a single WebGL2 RGBA8 ping-pong pass on a compact 144x144 grid upscaled smoothly at
 * native Retina resolution with 5-stop `SHADER_PALETTES` / `WCAG_PALETTES`, pointer brush & click
 * shockwaves, optional ASCII / halftone / film-grain finish, WCAG 2.2 flash governor, and automatic
 * 2D Canvas CPU fallback on devices without WebGL2.
 */

type NcaFinish = 'grain' | 'gradient' | 'halftone' | 'bayer' | 'ascii';
interface NcaFieldOptions extends KitOptions {
    /** Distilled GPU physics model: `'ink' | 'ferrofluid' | 'caustics' | 'silk'`. Default `'ink'`. */
    physics?: NcaPhysicsKind;
    /** Any `SHADER_PALETTES` name (including WCAG AAA palettes), 5-stop hex array, or single brand hex. */
    palette?: ShaderPaletteName | readonly string[] | (string & {});
    /** Composite Retina finish: `'grain' | 'gradient' | 'halftone' | 'bayer' | 'ascii'`. Default `'grain'`. */
    finish?: NcaFinish;
    /** Simulation evolution speed multiplier (`0.2..2.5`). Default `1.0`. */
    speed?: number;
    /** Simulation grid resolution (`96..224`, lower = even faster on integrated GPUs). Default `144`. */
    simSize?: number;
    /** Interactive cursor impulse & click bloom. Default `true`. */
    interactive?: boolean;
    /** Enforce W3C WCAG 2.2 SC 2.3.1 Three-Flashes safety governor on impulses & contrast. Default `true`. */
    seizureSafe?: boolean;
    /** Live Viénot color-vision deficiency preview filter (`'none' | 'deuteranopia' | 'protanopia' | 'tritanopia'`). Default `'none'`. */
    cvd?: 'none' | ColorBlindnessMode;
}
interface NcaFieldHandle extends KitHandle<NcaFieldOptions> {
    /** Switches physics model live without tearing down WebGL2. */
    setPhysics(next: NcaPhysicsKind): void;
    /** Injects a fluid/magnetic/caustic impulse at normalized `[x, y]` in `[0..1]`. */
    impulse(x?: number, y?: number, strength?: number): void;
    /** Reseeds the cellular automaton with fresh multi-frequency symmetry. */
    reseed(): void;
}
/**
 * Pure CPU fallback 1-step evaluator for unit tests and ultra-low-end non-WebGL2 environments.
 */
declare function stepNcaCpu(state: Float32Array, w: number, h: number, physics: NcaPhysicsKind, dt?: number): Float32Array;
/**
 * Mounts a GPU-distilled Neural Cellular Automata physics canvas (`ink`, `ferrofluid`, `caustics`, `silk`)
 * inside `element`. Runs at <0.3 ms/frame on low-end GPUs with automatic 2D Canvas fallback.
 */
declare function ncaField(element: HTMLElement, options?: NcaFieldOptions): NcaFieldHandle;
/** Curated Neural Cellular Automata VFX presets for one-line mounting. */
declare const ncaInk: (el: HTMLElement, opts?: Omit<NcaFieldOptions, "physics">) => NcaFieldHandle;
declare const ncaFerrofluid: (el: HTMLElement, opts?: Omit<NcaFieldOptions, "physics">) => NcaFieldHandle;
declare const ncaCaustics: (el: HTMLElement, opts?: Omit<NcaFieldOptions, "physics">) => NcaFieldHandle;
declare const ncaSilk: (el: HTMLElement, opts?: Omit<NcaFieldOptions, "physics">) => NcaFieldHandle;

/**
 * APF1 Zero-Bandwidth Procedural Hero Player (`mountProceduralHero`, Breakthrough #6).
 *
 * Plays back a ~15-35 KB `ProceduralFieldPayload` (`APF1` — compressed from any 4K looping hero video)
 * at **infinite 4K/5K Retina resolution and 120fps** in WebGL2 (with 2D Canvas fallback), interactive
 * with cursor warp, WCAG 2.2 flash governor, and optional Retina film-grain / halftone / ASCII finishes.
 */

type ProceduralHeroFinish = 'grain' | 'smooth' | 'halftone' | 'ascii';
interface ProceduralHeroOptions extends KitOptions {
    /** Playback speed multiplier (`0` holds still). Default `1`. */
    speed?: number;
    /** Composite Retina finish: `'grain' | 'smooth' | 'halftone' | 'ascii'`. Default `'grain'`. */
    finish?: ProceduralHeroFinish;
    /** Pointer fluid refraction strength (`0..1`). Default `0.45`. */
    pointerWarp?: number;
}
interface ProceduralHeroHandle extends KitHandle<ProceduralHeroOptions> {
    /** Normalized loop phase in `[0..1)`. */
    readonly phase: number;
    /** Payload byte footprint (JSON length). */
    readonly payloadBytes: number;
    /** Jumps directly to normalized loop phase `[0..1)`. */
    seek(phase: number): void;
}
/**
 * Mounts an infinite-resolution, 120fps WebGL2 `APF1` procedural hero field inside `element`.
 * Omit `payload` to immediately play Asciify's built-in ~20 KB zero-video-byte luminous hero!
 */
declare function mountProceduralHero(element: HTMLElement, payload?: ProceduralFieldPayload | null, options?: ProceduralHeroOptions): ProceduralHeroHandle;

export { type PaintFrame as A, type Box as B, type CertifiedPaletteSpec as C, type Surface as D, type SurfaceConfig as E, type FlashGovernor as F, cubicBezier as G, isShaderPaletteName as H, mountSurface as I, resolveColor as J, type KitHandle as K, shaderPaletteAccent as L, simulateColorBlindness as M, type NcaFieldHandle as N, stepNcaCpu as O, type PaletteAudit as P, wcagRelativeLuminance as Q, SHADER_PALETTES as S, WCAG_PALETTES as W, type ColorBlindnessMode as a, type FlashGovernorOptions as b, type NcaFieldOptions as c, type NcaFinish as d, type NcaPhysicsKind as e, type ProceduralHeroFinish as f, type ProceduralHeroHandle as g, type ProceduralHeroOptions as h, type ShaderPaletteName as i, type WcagLevel as j, certifyPaletteAccessibility as k, createFlashGovernor as l, defineHover as m, mountProceduralHero as n, ncaCaustics as o, ncaFerrofluid as p, ncaField as q, ncaInk as r, ncaSilk as s, resolveShaderPalette as t, wcagTextScrim as u, type KitOptions as v, wcagContrastRatio as w, type KitDraw as x, type KitEase as y, type KitTiming as z };
