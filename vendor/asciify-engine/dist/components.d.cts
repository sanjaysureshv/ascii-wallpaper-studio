import { K as KitHandle, v as KitOptions, i as ShaderPaletteName } from './procedural-hero-Be1OzFNh.cjs';
export { B as Box, C as CertifiedPaletteSpec, a as ColorBlindnessMode, F as FlashGovernor, b as FlashGovernorOptions, x as KitDraw, y as KitEase, z as KitTiming, N as NcaFieldHandle, c as NcaFieldOptions, d as NcaFinish, e as NcaPhysicsKind, A as PaintFrame, P as PaletteAudit, f as ProceduralHeroFinish, g as ProceduralHeroHandle, h as ProceduralHeroOptions, S as SHADER_PALETTES, D as Surface, E as SurfaceConfig, W as WCAG_PALETTES, j as WcagLevel, k as certifyPaletteAccessibility, l as createFlashGovernor, G as cubicBezier, n as mountProceduralHero, I as mountSurface, o as ncaCaustics, p as ncaFerrofluid, q as ncaField, r as ncaInk, s as ncaSilk, J as resolveColor, t as resolveShaderPalette, M as simulateColorBlindness, O as stepNcaCpu, w as wcagContrastRatio, Q as wcagRelativeLuminance, u as wcagTextScrim } from './procedural-hero-Be1OzFNh.cjs';
import { C as CHARACTER_SETS } from './characters-BnlFrZyS.cjs';
import { v as FieldMark } from './glyph-field-DA19r5vM.cjs';
export { D as DitherPatternKind, a as DitherPatternOptions, b as DitherPatternStyle, d as ditherPatternCss, c as ditherPatternDataUri, e as ditherPatternSvg } from './dither-pattern-twALm1CB.cjs';
import './procedural-codec-B7lclfK-.cjs';
import './hover-guide-DdFnAnfU.cjs';

type BeamPalette = 'colorful' | 'mono' | 'ocean' | 'sunset' | readonly string[];
type BeamMode = 'rotate' | 'pulse' | 'progress';
interface BeamOptions extends KitOptions {
    /** A named palette, or your own hex stops looped once round the border. `mono` draws in the ink. Default `colorful`. */
    palette?: BeamPalette;
    /** `rotate`: two arcs turn round the border. `pulse`: the whole border breathes. `progress`: all but dark at rest, a progress ring while work runs. */
    mode?: BeamMode;
    /** `dots` is a fine halftone; `glyphs` draws the light in small characters. */
    grain?: 'dots' | 'glyphs';
    /** Lap speed multiplier. 1 is a 2.6 second lap. */
    speed?: number;
    /** Faster and brighter while the pointer is over the element or it holds visible focus. Default true. */
    hover?: boolean;
    /** How far the glow reaches inward, in CSS px. It also stops 2px short of the element's padding. Default 18. */
    depth?: number;
}
interface BeamHandle extends KitHandle<BeamOptions> {
    /** Work is running, 0–1. In `progress` mode the ring grows clockwise from the top to this point; the other modes speed up as it fills. */
    progress(value: number): void;
    /** The light closes into a full ring, a flash sweeps once round it, a green fade settles, then the beam goes back to rest. */
    success(): void;
    /** Everything stops, flickers red twice and cracks into dim red fragments, which stay until `reset()` or `progress()`. */
    error(): void;
    /** Back to rest. */
    reset(): void;
}
declare const BEAM_PALETTES: Record<'colorful' | 'mono' | 'ocean' | 'sunset', readonly string[]>;
/** 256 steps of a looped palette, each at full value with its luminance, so a pixel is one lookup. */
declare function beamPalette(palette: BeamPalette): Float32Array<ArrayBuffer>;
/**
 * A band of light round an element's border, drawn as fine halftone dots or small characters inside the edge.
 * The field covers the element exactly and is clipped to its computed corner radii, so nothing lands past its corners.
 */
declare function beam(element: HTMLElement, options?: BeamOptions): BeamHandle;

interface DecodeOptions extends KitOptions {
    /** Text to draw instead of the element's own, centred and as large as fits; `\n` breaks lines. By default the element's text is drawn exactly where the browser lays it out. */
    text?: string;
    /** Total length in ms: the first 30% is drift alone, then the words resolve left to right. Default 800. */
    duration?: number;
    /**
     * `visible` decodes when the element scrolls into view; `manual` waits for `replay()`; `scroll` ties the decode to scroll
     * position, resolving as the element rises into view and undoing as it leaves (and idling while the page is still). Default `visible`.
     */
    trigger?: 'visible' | 'manual' | 'scroll';
    /**
     * Scramble the element's own HTML text instead of drawing a field: a front sweeps left to right turning each letter into flickering
     * letters of another alphabet, and a second front a few letters behind it sets the real letters down, in the element's own font
     * and size. `true` uses the built-in alphabets (kana, Hangul, Han, accented Latin, Cyrillic, Greek, signs), a new one each run, or
     * the alphabet of the word it is heading to; or give your own list, one string of letters per alphabet. No WebGL is needed.
     * The default `duration` becomes 900.
     */
    scramble?: boolean | string[];
    /**
     * With `scramble`: words to cycle the element's first text through, as a headline that greets in several languages
     * ("Connect", "つながる", "Conectar"). Each change sweeps from the old word to the new one, then holds for `hold` ms.
     */
    cycle?: string[];
    /** Ms each word of `cycle` holds. Default 2600. */
    hold?: number;
    /** Decode again when the pointer enters. Default true. */
    replayOnHover?: boolean;
    /** `glyphs` keeps the headline in characters; `text` hands back to the crisp HTML text at the end. Default `glyphs`. */
    settle?: 'glyphs' | 'text';
}
interface DecodeHandle extends KitHandle<DecodeOptions> {
    /** Plays the decode again from the drift. */
    replay(): void;
}
/** The built-in alphabets `scramble: true` flips through. */
declare const SCRAMBLE_SCRIPTS: string[];
/** A headline that condenses out of a drifting field of characters, left to right through a flickering band. */
declare function decode(element: HTMLElement, options?: DecodeOptions): DecodeHandle;

interface OdometerOptions extends KitOptions {
    /** The starting value. Default 0. */
    value?: number;
    /** Turns the value into the text shown. Default `toLocaleString()`. */
    format?: (value: number) => string;
    /** Milliseconds the first changed column rolls; each column to its right rolls `stagger` ms longer. Defaults 360 and 60. */
    duration?: number;
    stagger?: number;
    /** Glyphs the columns roll through. Default `#%*+=-:`. */
    glyphs?: string;
    /** `text`: crisp text at rest, characters only while a column rolls. `glyph`: the whole figure is drawn in characters. Default `text`. */
    face?: 'text' | 'glyph';
}
interface OdometerHandle extends KitHandle<OdometerOptions> {
    /** Shows a new value; only the changed digits roll, leftmost first. */
    set(value: number): void;
    readonly value: number;
}
/**
 * A figure in the page's own font whose changed digits roll through glyphs and land back on the crisp digit.
 * The element's text becomes one span per character; a visually hidden live copy announces each value.
 */
declare function odometer(element: HTMLElement, options?: OdometerOptions): OdometerHandle;

interface ButtonLoadingOptions extends KitOptions {
    /** The idle label. Default: the label element's text. */
    text?: string;
    /** The element holding the label text. Default: the button itself. Pass it when the button also holds an icon. */
    label?: HTMLElement;
    /** Put a check (a crisp SVG) before the success label. Default true. */
    check?: boolean;
    /** Shake the button on failure (skipped under reduced motion). Default true. */
    shake?: boolean;
    /** A live region to announce each state in. Optional. */
    announce?: HTMLElement;
    /** An icon-only button's icon. Default: the first `svg` when the button has no text. One breathing cell stands in for it while loading, and a check while it shows success. */
    icon?: Element | null;
}
type ButtonState = 'idle' | 'loading' | 'success' | 'error';
interface ButtonLoadingHandle extends KitHandle<ButtonLoadingOptions> {
    /** Busy: the label decodes in, then a wave cycles each letter through glyphs until the next call. */
    start(label?: string): void;
    /** Decodes in the success label (with a check). */
    succeed(label?: string): void;
    /** Decodes in the failure label, with a short shake. */
    fail(label?: string): void;
    /** Back to the idle label. */
    reset(label?: string): void;
    readonly state: ButtonState;
}
/**
 * A button whose label cycles through characters while its request runs, then decodes into the result.
 * The width never changes: it grows to the widest label it has shown and holds there until `destroy()`.
 * An icon-only button keeps its icon: while loading one cell over it breathes through the glyphs, and success swaps in a check.
 */
declare function buttonLoading(button: HTMLElement, options?: ButtonLoadingOptions): ButtonLoadingHandle;

type OrbState = 'idle' | 'loading' | 'success' | 'warning' | 'error';
type Outcome = 'success' | 'warning' | 'error';
interface StatusOrbOptions extends KitOptions {
    /** Tint the characters with the outcome's colour. Default true. */
    colourByState?: boolean;
    /** Close the orbit into a ring around the mark; false leaves the bare mark. Default true. */
    ring?: boolean;
    /** Outcome colours: CSS colours or custom properties. Defaults read `--ascii-success`, `--ascii-warning` and `--ascii-error`. */
    colors?: Partial<Record<Outcome, string>>;
}
interface StatusOrbHandle extends KitHandle<StatusOrbOptions> {
    idle(): void;
    loading(): void;
    success(): void;
    warning(): void;
    error(): void;
    readonly state: OrbState;
}
/** An orb of characters: it orbits while work runs, then closes into a ring around a check, '!' or X, tinted by the outcome. */
declare function statusOrb(element: HTMLElement, options?: StatusOrbOptions): StatusOrbHandle;

type SkeletonBlock = 'text' | 'photo' | 'avatar';
interface SkeletonOptions extends KitOptions {
    /** Selector for the placeholder blocks inside the element. `data-block` may name the kind (`text`, `photo`, `avatar`); images default to photo. Default `[data-block]`. */
    blocks?: string;
    /** One shimmer pass in ms. The wave loops without a pause until `resolve()`. Default 1400. */
    shimmer?: number;
    /** Each block resolves over this many ms. Default 420. */
    resolve?: number;
    /** Ms between blocks resolving, unless a block sets `data-delay`. Default 60. */
    stagger?: number;
    /** An image block develops in characters over this many ms. Default 640. */
    develop?: number;
}
interface SkeletonHandle extends KitHandle<SkeletonOptions> {
    /** The data has landed: each block resolves into its content. Resolves when the last one has. */
    resolve(): Promise<void>;
    /** Back to the shimmering skeleton, for a reload. */
    reset(): void;
    readonly loading: boolean;
}
/** Placeholder blocks drawn in characters with a shimmer sweeping across; on `resolve()` each block hands over to its content. */
declare function skeleton(element: HTMLElement, options?: SkeletonOptions): SkeletonHandle;

type PillTone = 'green' | 'amber' | 'red' | 'neutral' | 'new';
interface PillOptions extends KitOptions {
    /** The tone of a pill without `data-tone`. `new` is a solid pill led by a sparkle. Default `neutral`. */
    tone?: PillTone;
    /**
     * A live state: the indicator moves. Amber turns a half-filled dot like a spinner (syncing); any other tone breathes its dot.
     * `data-live` on a pill wins. Default false. Neutral shows an open ring, and a pill turning red blinks its dot open twice.
     */
    live?: boolean;
    /** A one-cell glyph before the label, drawn over the pill's `[data-dot]` element (one is added when missing): a status dot, or a `new` pill's sparkle. Default true. */
    indicator?: boolean;
    /** A `new` pill's sparkle twinkles when the pointer enters it. Default true. */
    sheen?: boolean;
    /** Glyph hues to paint, as `[r, g, b]` 0–255, for the light and dark ground. */
    tones?: Partial<Record<'light' | 'dark', Partial<Record<PillTone, [number, number, number]>>>>;
}
interface PillHandle extends KitHandle<PillOptions> {
    /** Twinkles the sparkle on one pill, or on every `new` pill. */
    sheen(pill?: HTMLElement): void;
    /** Sets a count pill (`data-count`) to `value`; only the changed digits roll. Without `pill`, the first count pill. */
    count(value: number | string, pill?: HTMLElement): void;
    /** Re-reads each pill's `data-tone` and `data-live`; tone changes ease over 240ms. `update()` does this too. */
    refresh(): void;
}
/** Glyph hues painted into the source. The field normalises each hue and takes the glyph from its brightness. `new` is the neutral sparkle. */
declare const PILL_TONES: Record<'light' | 'dark', Record<PillTone, [number, number, number]>>;
/**
 * Pills and badges whose characters stay inside them: a glyph dot in each status pill's tone that breathes while live, turns
 * while syncing and blinks on failure, a sparkle on `new` pills and rolling digits on count pills. One element gets a field under its text; a list shares one field over their common
 * container (one WebGL context for all), with each pill's labels lifted above it.
 */
declare function pill(target: HTMLElement | Iterable<HTMLElement>, options?: PillOptions): PillHandle;

interface TabsOptions extends KitOptions {
    /** The tab elements. Default: the tablist's `[role="tab"]` children. */
    tabs?: string;
    /** The tab shown first. Default: the one with `aria-selected="true"`, else 0. */
    active?: number;
    /** How long the indicator glides to a new tab, in ms. Default 440. */
    duration?: number;
    /** How the kit shows panels named by `aria-controls`: `hidden` toggles the attribute, `attribute` toggles `data-active`, `none` leaves them. Default `hidden`. */
    panels?: 'hidden' | 'attribute' | 'none';
    /** Wire clicks and arrow, Home and End keys, and keep `aria-selected` and roving `tabindex` in step. Default true. */
    manage?: boolean;
    /** Called after the active tab changes. */
    onChange?: (index: number, tab: HTMLElement) => void;
}
interface TabsHandle extends KitHandle<TabsOptions> {
    /** Selects a tab; the indicator glides across to it. `focus` moves keyboard focus too. */
    select(index: number, focus?: boolean): void;
    readonly active: number;
}
/**
 * Segmented tabs with a gliding indicator. The pill itself is yours to style from `--tabs-x`, `--tabs-y`, `--tabs-w` and `--tabs-h`,
 * which the kit sets on the tablist every frame, so its outline stays crisp; the field draws a row of characters along its foot
 * that streaks dense toward the leading end in flight and settles into an even, tapered line as it lands.
 */
declare function tabs(tablist: HTMLElement, options?: TabsOptions): TabsHandle;

/** One update from an image provider. Either may be a Blob or a URL. */
interface ImageUpdate {
    preview?: Blob | string;
    final?: Blob | string;
}
type ImageStream = AsyncIterable<ImageUpdate> | (() => AsyncIterable<ImageUpdate>);
type GenerateState = 'idle' | 'generating' | 'done' | 'failed';
interface ImageGenerateOptions extends KitOptions {
    /** Starts generating straight away. A function is called again by `run()` for each new request. */
    stream?: ImageStream;
    /** The photo that crossfades in over the field. Default: the first `<img>` inside the element. */
    image?: HTMLImageElement | null;
    /** Writes the elapsed time while generating, such as `4.2s`. */
    elapsed?: HTMLElement | null;
    /** Called on every state change. */
    onState?: (state: GenerateState, error?: unknown) => void;
}
interface ImageGenerateHandle extends KitHandle<ImageGenerateOptions> {
    /** Starts a request (a finished image dissolves back into the ground first). Resolves with the final state. */
    run(stream?: ImageStream): Promise<GenerateState>;
    /** Abandons a running request and returns to the idle ground. */
    reset(): void;
    readonly state: GenerateState;
}
/**
 * An image being generated: the field drifts with an elapsed clock, each streamed preview develops in a step sharper,
 * then the final image, and the photo crossfades in. Works with any provider that can be wrapped as an async iterable.
 */
declare function imageGenerate(element: HTMLElement, options?: ImageGenerateOptions): ImageGenerateHandle;

/** What the content-aware Silk Veil draws along its depth-relighting wave or 3D cloth folds. */
type SilkVeilMode = 'dots' | 'ascii' | 'braille' | 'blocks' | 'dither';
/** Visual engine: `'lumen'` (photo-adaptive WebGL2 3D depth relighting wave + optical micro-dot wavefront) or `'cloth'` (draping 3D organza cloth folds). */
type SilkVeilVariant = 'lumen' | 'cloth';
/** Lifecycle phase for AI image generation, inpainting, upscaling, or progressive reveals. */
type SilkVeilState = 'idle' | 'generating' | 'refining' | 'done';
/** Pointer hover behavior when the cursor glides over the image. */
type SilkVeilHover = 'wake' | 'ripple' | 'none';
/** Click / tap response on the veil surface. */
type SilkVeilClick = 'ripple' | 'crystallize' | 'none';
/** Optional audio or synthetic beat source driving organic veil wave pulses. */
type SilkVeilAudio = false | null | HTMLMediaElement | MediaStream | AnalyserNode | {
    bpm: number;
    reactivity?: number;
};
/** Optional external depth map (URL, image, canvas, or ImageBitmap). Grayscale R = depth; RGB-packed maps use R = depth, G = subject mask, B = silhouette rim. */
type SilkVeilDepthMap = string | HTMLImageElement | HTMLCanvasElement | ImageBitmap | null;
interface SilkVeilOptions extends KitOptions {
    /** Image element to drape with the veil. Default: first `<img>` inside `element`. */
    image?: HTMLImageElement | null;
    /** Optional external depth map (e.g. baked Depth Anything V2 + SAM 2 `.webp`) for exact 3D subject/background light refraction. Falls back automatically to real-time client-side bilateral pseudo-depth when omitted or loading. */
    depthMap?: SilkVeilDepthMap;
    /** Visual engine: `'lumen'` (photo-adaptive WebGL2 3D depth relighting wave & optical micro-dots, default) or `'cloth'` (3D organza folds). */
    variant?: SilkVeilVariant;
    /** Rendering mark along the wavefront / folds: `'dots'` (optical micro-dots), `'ascii'`, `'braille'`, `'blocks'`, or `'dither'` (64-level Bayer). Default `'dots'`. */
    mode?: SilkVeilMode;
    /** Named character set (any of `CHARACTER_SETS`) or custom string for `'ascii'` mode. Default `' .·:+*#'`. */
    charset?: keyof typeof CHARACTER_SETS | (string & {});
    /** Lifecycle phase: `'generating'` (dense luminous cloth folds), `'refining'` (sheer travelling organza waves over sharp image), `'done'` (clear until hover), or `'idle'`. Default `'refining'`. */
    state?: SilkVeilState;
    /** Enable real-time Sobel edge + luminance + color analysis so folds accentuate shadows & contours while keeping highlights crystal-sharp. Default `true`. */
    contentAware?: boolean;
    /** Paint a real multi-stop blurred ambient canvas sampled from the image itself behind the floating frame. Default `true`. */
    ambientBleed?: boolean;
    /** Softly feather all four rectangular edges so the image floats seamlessly out of the ambient aura. Default `true`. */
    feather?: boolean;
    /** Enable gentle 3D perspective breathing & pointer tilt parallax (0px layout shift). Default `true`. */
    float?: boolean;
    /** Mark tint: `'auto'` (luminous pearl harmonized with local RGB), `'pearl'` (pure warm alabaster), or any CSS hex color. Default `'auto'`. */
    tint?: 'auto' | 'pearl' | (string & {});
    /** Base lattice pitch in CSS pixels (2.8–16). Default `3.6` for dots/dither, `6.2` for braille, `6.8` for ascii/blocks. */
    density?: number;
    /** Wave animation speed multiplier (0 holds still). Default `1`. */
    speed?: number;
    /** Pointer hover behavior (`'wake'` wakes the silk cloth & tilts gently, `'ripple'` displaces, `'none'` disables). Default `'wake'`. */
    hover?: SilkVeilHover;
    /** Click / tap response (`'ripple'` sends an expanding caustic cloth wave, `'crystallize'` plays a full reveal). Default `'ripple'`. */
    click?: SilkVeilClick;
    /** Optional Web Audio or `{ bpm }` reactivity. Default `false`. */
    audio?: SilkVeilAudio;
    /** Called whenever lifecycle state changes. */
    onState?: (state: SilkVeilState) => void;
}
interface SilkVeilHandle extends KitHandle<SilkVeilOptions> {
    /** Current lifecycle state. */
    readonly state: SilkVeilState;
    /** Transitions cleanly between `'generating'`, `'refining'`, `'done'`, and `'idle'`. */
    setState(next: SilkVeilState): void;
    /** Switches mark mode (`'dots' | 'ascii' | 'braille' | 'blocks' | 'dither'`) and optional charset on the fly. */
    setMode(mode: SilkVeilMode, charset?: SilkVeilOptions['charset']): void;
    /** Switches between `'lumen'` (photo-adaptive WebGL2 3D depth relighting wave) and `'cloth'` (3D organza folds). */
    setVariant(variant: SilkVeilVariant): void;
    /** Updates or clears an optional external 3D depth map (`depthMap: null` reverts to real-time bilateral pseudo-depth). */
    setDepthMap(depthMap?: SilkVeilDepthMap): void;
    /** Fires an expanding luminous caustic cloth ripple at normalized `[0..1, 0..1]` (default center). */
    ripple(x?: number, y?: number): void;
    /** Plays a full `generating -> refining -> done` reveal sequence (resolves on completion). */
    replay(durationMs?: number): Promise<void>;
    /** Re-analyzes the underlying image & refreshes the blurred ambient aura after `img.src` changes. */
    refreshContent(): void;
    /** Feeds external audio energy `(0..1)` when driving reactivity manually. */
    setEnergy(level: number): void;
}
interface ContentField {
    readonly width: number;
    readonly height: number;
    readonly luma: Float32Array;
    readonly edge: Float32Array;
    readonly gradX: Float32Array;
    readonly gradY: Float32Array;
    /** Smooth edge-preserving bilateral 3D depth surface derived from subject form & silhouette contours (or external depth map). */
    readonly depth: Float32Array;
    /** Smooth horizontal 3D surface normal gradient of `depth` for true form-hugging mask draping. */
    readonly depthGradX: Float32Array;
    /** Smooth vertical 3D surface normal gradient of `depth` for true form-hugging mask draping. */
    readonly depthGradY: Float32Array;
    /** Soft foreground subject mask `[0..1]` (from SAM 2 depth map G channel or bilateral figure-ground saliency). */
    readonly subjectMask: Float32Array;
    /** Crisp 3D depth/silhouette discontinuity rim `[0..1]` (from Depth+SAM map B channel or structure tensor). */
    readonly depthRim: Float32Array;
    readonly rgb: Uint8ClampedArray;
    readonly ambientRgb: readonly [number, number, number];
    /** Auto-detected normalized `[x, y]` origin of the photo's dominant key light source. */
    readonly lightOrigin: readonly [number, number];
    /** Auto-detected `[r, g, b]` color temperature of the photo's key highlights (0–255). */
    readonly lightRgb: readonly [number, number, number];
}
/**
 * Pure pixel-buffer analyzer: computes perceptual luminance, Sobel edge magnitude, directional contour gradient,
 * and dominant edge-perimeter ambient halo RGB in ~1ms with zero DOM dependencies.
 */
declare function analyzeContentPixels(rgba: Uint8ClampedArray, width: number, height: number): ContentField;
/**
 * Pure pixel-buffer merger: blends an external depth RGBA buffer (either RGB-packed
 * `R=depth, G=subjectMask, B=depthRim` or grayscale `R=G=B=depth`) into an existing `ContentField`.
 */
declare function mergeDepthMapPixels(base: ContentField, px: Uint8ClampedArray): ContentField;
/**
 * Content-aware 3D organza Silk Veil for AI image generation, upscaling, and live reveals.
 * Projects an ultra-fine pinpoint micro-dot, ASCII, Braille, block, or Bayer 8×8 cloth mesh
 * onto a 3D undulating wave surface where steep cloth folds naturally compress into luminous
 * moiré ribbons over a crystal-sharp image, framed by a real blurred ambient color backdrop,
 * 4-edge rectangular feathering, and serene 3D floating perspective tilt.
 */
declare function silkVeil(element: HTMLElement, options?: SilkVeilOptions): SilkVeilHandle;

/**
 * Single-Image -> Interactive 3D Relightable & Spatial-Parallax Field (Breakthrough #1).
 *
 * Runs a GPU-distilled 3.1 KB int8 Multi-Scale Pyramid Micro-CNN (`SpatialMicroNet`, trained
 * offline on Colab L4 against Depth Anything V2 Large + SAM 2.1 Large) in ~2-4 ms in pure JS
 * with ZERO runtime ML dependencies, predicting:
 *   - `depth`       [0..1] monocular 3D depth surface
 *   - `normalX/Y`   [-1..1] 3D surface normals
 *   - `subjectMask` [0..1] foreground subject isolation
 *   - `tangentX/Y`  unit 2D streamline tangent field (for Form-Following 3D Contour Typography)
 *
 * `spatialRelight()` wraps any `<img>` in a 120fps WebGL2 3D Spatial-Parallax & Cursor-Relighting
 * surface (with disocclusion-aware inverse parallax, real-time 3D Phong/Fresnel lighting, cast
 * depth shadows, and optional optical ASCII/micro-dot highlights — plus automatic 2D fallback on
 * low-end devices without WebGL2).
 */

interface SpatialField {
    readonly width: number;
    readonly height: number;
    /** Predicted monocular 3D depth [0..1] (higher = closer foreground). */
    readonly depth: Float32Array;
    /** Predicted 3D surface normal X component [-1..1]. */
    readonly normalX: Float32Array;
    /** Predicted 3D surface normal Y component [-1..1]. */
    readonly normalY: Float32Array;
    /** Predicted foreground subject probability mask [0..1]. */
    readonly subjectMask: Float32Array;
    /** Smooth singularity-free 2D surface flow tangent X (for form-following typography). */
    readonly tangentX: Float32Array;
    /** Smooth singularity-free 2D surface flow tangent Y (for form-following typography). */
    readonly tangentY: Float32Array;
    /** Local directional coherence [0..1] (high along edges/contours, low in flat skies). */
    readonly coherence: Float32Array;
}
interface SpatialRelightOptions extends KitOptions {
    /** Image element to turn into a 3D spatial scene. Default: first `<img>` inside `element`. */
    image?: HTMLImageElement | null;
    /** Optional external RGB-packed or grayscale depth map URL/element (falls back automatically to on-device SpatialMicroNet!). */
    depthMap?: string | HTMLImageElement | HTMLCanvasElement | null;
    /** 3D parallax displacement depth (0..1). Default `0.55`. */
    parallax?: number;
    /** Real-time 3D cursor light intensity (0..1.5). Default `0.9`. */
    light?: number;
    /** Grazing-angle Fresnel rim glow around the 3D subject silhouette (0..1.5). Default `0.65`. */
    rim?: number;
    /** Optical highlight lens mark: `'none' | 'dots' | 'ascii' | 'engraving'`. Default `'dots'`. */
    mark?: 'none' | 'dots' | 'ascii' | 'engraving';
    /** Key light hex color. Default `'#fff5e6'` (warm studio key). */
    lightColor?: string;
    /** Ambient rim hex color. Default `'#7ec4ff'` (cool studio rim). */
    rimColor?: string;
    /** Gentle autonomous 3D breathing when pointer is idle. Default `true`. */
    breathe?: boolean;
    /** Analysis grid size (32..64). Lower = faster on ultra-low-end CPUs. Default `48`. */
    resolution?: number;
}
interface SpatialRelightHandle extends KitHandle<SpatialRelightOptions> {
    /** Current inferred 3D spatial field (available synchronously once image has decoded). */
    readonly spatial: SpatialField | null;
    /** Programmatically aims the 3D camera parallax & key light to normalized `[x, y]` in `[0..1]`. */
    lookAt(x: number, y: number): void;
    /** Re-runs on-device 3D neural inference after `img.src` changes. */
    refresh(): void;
}
/**
 * Computes a smooth, singularity-free 2D surface flow tangent field (`tangentX`, `tangentY`, `coherence`)
 * by combining multi-scale luminance structure tensors with 3D surface normal iso-contours.
 * Powers Breakthrough #3 (Form-Following 3D Contour Typography / Living Engraving).
 */
declare function computeTangentField(luma: Float32Array, normalX: Float32Array, normalY: Float32Array, width: number, height: number): {
    tangentX: Float32Array;
    tangentY: Float32Array;
    coherence: Float32Array;
};
/**
 * Pure zero-dependency on-device 3D neural inference (`SpatialMicroNet`, 3.1 KB int8).
 * Predicts monocular 3D depth, 3D surface normals, foreground subject mask, and contour
 * tangent streamlines for ANY RGBA pixel buffer in ~2-4 ms on CPU (works in Node, workers, and browsers).
 */
declare function inferSpatialField(rgba: Uint8ClampedArray, width: number, height: number): SpatialField;
/**
 * Turns ANY flat 2D `<img>` inside `element` into an interactive 120fps 3D Spatial-Parallax &
 * Relightable scene powered by Asciify's on-device 3.1 KB `SpatialMicroNet` (zero server, zero ML deps).
 */
declare function spatialRelight(element: HTMLElement, options?: SpatialRelightOptions): SpatialRelightHandle;

type ContourTypographyMode = 'engraving' | 'ascii' | 'stipple' | 'braille' | 'sextant' | 'kanji';
interface ContourFieldOptions extends KitOptions {
    /** Source `<img>` to render as form-following 3D typography. Default: first `<img>` in `element`. */
    image?: HTMLImageElement | null;
    /** Visual mode: `'engraving'`, `'ascii'` (6D shape-matched Asciify Optical), `'stipple'`, or `'braille'` (true 2×4 sub-pixel). Default `'engraving'`. */
    mode?: ContourTypographyMode;
    /** Ink hex color (or `'source'` to color strokes/glyphs in the photo's real RGB). Default `'#f2eee6'`. */
    ink?: string;
    /** Paper / ground hex color. Default `'#0c0b0e'`. */
    background?: string;
    /** Spacing between contour lines / character cell height in CSS pixels (4..18). Default `7`. */
    spacing?: number;
    /** Streamline & 3D relief strength (0 = flat rigid grid, 1 = full 3D form-following contours). Default `1`. */
    flowAlign?: number;
    /** Subtle living light shimmer sweeping across 3D contours (0 = still museum print). Default `0.45`. */
    motion?: number;
    /** Interactive cursor lens that refracts 3D depth & casts specular key light. Default `true`. */
    interactive?: boolean;
    /** Custom ASCII ramp or subset for `'ascii'` mode. Default: full 95-char shape-matched ASCII. */
    charset?: string;
    /** Font family used in `'ascii'` mode. Default `'"Asciify Optical", "JetBrains Mono", ui-monospace, Menlo, monospace'`. */
    fontFamily?: string;
    /** Glyph measurement preset for `'ascii'` mode (`'asciify-optical' | 'dejavu' | 'jetbrains-mono'`). Default `'asciify-optical'`. */
    fontPreset?: 'asciify-optical' | 'dejavu' | 'jetbrains-mono' | 'geist-mono' | 'fira-code' | 'liberation-mono';
}
interface ContourFieldHandle extends KitHandle<ContourFieldOptions> {
    readonly spatial: SpatialField | null;
    refresh(): void;
}
/**
 * Mounts a locked-120fps Form-Following 3D Contour Typography & Optical ASCII canvas inside `element`.
 * Pre-renders high-detail 6D shape-matched `Asciify Optical` ASCII, copperplate engraving, 2×4 Braille,
 * or form stipple once, then applies GPU 3D depth refraction & studio lighting at <0.25 ms/frame.
 */
declare function contourField(element: HTMLElement, options?: ContourFieldOptions): ContourFieldHandle;

type SemanticMorphMark = 'ascii' | 'dots' | 'braille' | 'blocks';
interface SemanticPatchSet {
    readonly cols: number;
    readonly rows: number;
    /** Flattened `(cols * rows) * 8` unit-normalized DINOv2-aligned semantic embeddings. */
    readonly embeddings: Float32Array;
    /** Flattened `(cols * rows) * 3` sRGB `[0..255]` patch colors. */
    readonly rgb: Uint8Array;
    /** Flattened `(cols * rows)` perceptual luminance `[0..1]`. */
    readonly luma: Float32Array;
    /** Optional 95-char printable ASCII glyph index (`0..94`) from 6D shape matching. */
    readonly glyphIndices?: Uint8Array;
}
interface SemanticMorphOptions extends KitOptions {
    /** Array of image URLs, `HTMLImageElement`s, or `HTMLCanvasElement`s to morph semantically between. */
    sources: readonly (string | HTMLImageElement | HTMLCanvasElement)[];
    /** Particle mark: `'ascii' | 'dots' | 'braille' | 'blocks'`. Default `'ascii'`. */
    mark?: SemanticMorphMark;
    /** Background hex color. Default `'#08090c'`. */
    background?: string;
    /** Horizontal particle column density (`24..96`, default `74` -> ~3,000 high-detail Asciify glyphs at 120fps WebGL2!). */
    grid?: number;
    /** Morph flight duration in ms. Default `1350`. */
    duration?: number;
    /** Automatically cycle through `sources` every `intervalMs` ms (`0` disables auto-cycle). Default `3600`. */
    intervalMs?: number;
    /** Weight of DINOv2 semantic similarity vs spatial distance (`0..1`). Default `0.72`. */
    semanticWeight?: number;
    /** Custom ASCII density ramp (used if 2D fallback or custom ramp is desired). Default: full 95-char shape-matched ASCII. */
    charset?: string;
}
interface SemanticMorphHandle extends KitHandle<SemanticMorphOptions> {
    /** Current target source index. */
    readonly index: number;
    /** Morphs smoothly to source `index` along optimal-transport trajectories. */
    go(index: number): void;
    /** Advances to the next source. */
    next(): void;
    /** Scrubs morph progress directly (`0` = current source, `1` = next source — ideal for scroll-telling!). */
    setProgress(progress: number): void;
}
/**
 * Computes DINOv2-distilled 8-dimensional unit-normalized semantic embeddings on a `cols x rows` patch grid
 * for any RGBA pixel buffer in <2 ms (works in Node, workers, and browsers with zero ML deps).
 */
declare function computeSemanticEmbedding(rgba: Uint8ClampedArray, width: number, height: number, cols?: number, rows?: number): SemanticPatchSet;
/**
 * Fast bijective Semantic Optimal-Transport assignment:
 * - For `N <= 900`: exact global salience-ordered auction solver.
 * - For high-res grids (`N > 900`, e.g. 3,000+ glyphs): hierarchical 2-level semantic OT
 *   (exact global DINOv2 OT on macro-blocks + salience-sorted bijective pairing inside each block)
 *   keeping 100% exact bijection in <2 ms!
 */
declare function solveOptimalTransport(from: SemanticPatchSet, to: SemanticPatchSet, semanticWeight?: number): Uint16Array;
/**
 * Mounts a locked-120fps high-detail Semantic Optimal-Transport Glyph/Dot Morph canvas inside `element`.
 * Uses WebGL2 instanced rendering with Asciify's real 6D shape-matched `Asciify Optical` glyphs (~3,000+ cells)
 * and automatic 2D Canvas fallback.
 */
declare function semanticMorph(element: HTMLElement, options: SemanticMorphOptions): SemanticMorphHandle;

interface ProsodyFrame {
    readonly energy: number;
    readonly transient: number;
    readonly tension: number;
    readonly warmth: number;
    readonly speaking: number;
}
interface ProsodyAnalyzer {
    /** Feeds 16 normalized log-Mel band energies in `[0..1]` and returns expressive prosody state. */
    stepBands(bands16: ArrayLike<number>): ProsodyFrame;
    /** Reads raw FFT bins directly from a Web Audio `AnalyserNode` (or Uint8Array) and steps the neural GRU. */
    stepFrequencyData(bins: Uint8Array): ProsodyFrame;
    /** Convenience helper reading directly from an `AnalyserNode`. */
    stepAnalyser(analyser: AnalyserNode): ProsodyFrame;
    /** Resets the temporal Conv1D ring buffer & GRU hidden state to silence. */
    reset(): void;
}
/** Projects arbitrary linear FFT bins (e.g. 64..1024 bins from AnalyserNode) into 16 perceptual log-Mel bands. */
declare function fftBinsToLogMel16(bins: Uint8Array, out: Float32Array): void;
/**
 * Creates a stateful 1.5 KB neural audio prosody analyzer (`<0.05 ms/frame`).
 * Feed raw Web Audio `AnalyserNode` bins each animation frame to choreograph `voiceOrb`,
 * `silkVeil`, and backgrounds with genuine vocal & musical intelligence.
 */
declare function createProsodyAnalyzer(): ProsodyAnalyzer;

/**
 * Breakthrough #1: On-Device "Living Still" — Semantic Cinemagraph & Advected Optical ASCII.
 *
 * Runs `MotionPriorNet` (~3.1 KB int8 PyramidMicroNet distilled offline on Colab L4 from
 * OpenCLIP ViT-B-32 + physical fluid tangent flow over 1,000 real photographs) in ~2 ms on CPU,
 * predicting per-pixel `[motionMask, flowX, flowY, turbulence]`.
 *
 * A single 0.3 ms WebGL2 fragment shader then applies dual-phase seamless Eulerian flow-map
 * advection so water waves, ocean foam, clouds, mist, and foliage breathe and flow endlessly —
 * while faces, marble statues, rocks, and buildings stay 100% crisp and locked solid!
 *
 * Supports 4 finishes:
 *   - `'photo'`     — Seamless living cinemagraph with optical water-crest specular
 *   - `'ascii'`     — Real 95-glyph `Asciify Optical` WebGL2 atlas advected along liquid motion
 *   - `'sextant'`   — High-res 2×3 OKLab Unicode-style sub-cell mosaic with living flow
 *   - `'blueprint'` — Interactive neural motion-mask + streamline X-ray visualization
 */

type LivingStillFinish = 'photo' | 'ascii' | 'sextant' | 'blueprint';
interface MotionField {
    readonly width: number;
    readonly height: number;
    /** Semantic liquidity / motion mask [0..1] (high on water/clouds/foliage, ~0 on faces/stone/architecture). */
    readonly motionMask: Float32Array;
    /** Advection velocity X [-1..1]. */
    readonly flowX: Float32Array;
    /** Advection velocity Y [-1..1]. */
    readonly flowY: Float32Array;
    /** Foam/edge curl turbulence [0..1]. */
    readonly turbulence: Float32Array;
}
interface LivingStillOptions extends KitOptions {
    /** Image URL, `HTMLImageElement`, or `HTMLCanvasElement` (default: first `<img>` inside `element`). */
    source?: string | HTMLImageElement | HTMLCanvasElement | null;
    /** Visual finish: `'photo' | 'ascii' | 'sextant' | 'blueprint'`. Default `'photo'`. */
    finish?: LivingStillFinish;
    /** Flow advection speed (`0..2`). Default `0.85`. */
    speed?: number;
    /** Advection displacement strength (`0..1.5`). Default `0.85`. */
    strength?: number;
    /** Pointer / touch wake interaction (dragging stirs fluid currents!). Default `true`. */
    interactive?: boolean;
    /** Neural analysis grid resolution (`32..64`). Default `48`. */
    resolution?: number;
}
interface LivingStillHandle extends KitHandle<LivingStillOptions> {
    readonly motion: MotionField | null;
    /** Captures the current living frame as a PNG data URL. */
    exportPng(): string;
    refresh(): void;
}
/**
 * Pure zero-dependency on-device neural motion prior inference (`MotionPriorNet`, 3.1 KB int8).
 * Predicts where a still photograph wants to flow vs remain rock-solid (~2 ms CPU, works in Node & browsers).
 */
declare function inferMotionField(rgba: Uint8ClampedArray, width: number, height: number): MotionField;
/**
 * Mounts an On-Device "Living Still" WebGL2 canvas inside `element`.
 * Automatically runs the 3.1 KB `MotionPriorNet` on the photograph and animates liquid/wind
 * regions endlessly at 120fps while keeping faces, statues, and architecture completely locked.
 */
declare function livingStill(element: HTMLElement, options?: LivingStillOptions): LivingStillHandle;

/**
 * Breakthrough #2: Semantic-Material "Art-Director" Engine (`inferMaterialMap`, `materialArtDirector`).
 *
 * Runs `MaterialArtNet` (~3.1 KB int8 PyramidMicroNet distilled offline on Colab L4 from
 * OpenCLIP ViT-B-32 over 1,000 real photographs) in ~2 ms on CPU, predicting per-pixel
 * 5-class semantic visual material probabilities:
 *   0: `portrait`     — rendered with ultra-fine micro-stipple & Optical ASCII
 *   1: `water`        — rendered with flowing animated copperplate wave engraving
 *   2: `architecture` — rendered with razor-sharp geometric crosshatch & sextant blocks
 *   3: `organic`      — rendered with tactile 2×4 Braille dots & botanical grain
 *   4: `atmosphere`   — rendered with velvety spectral blue-noise film grain
 *
 * All 5 art-directed materials blend seamlessly in ONE 0.35 ms WebGL2 fragment shader at 120fps,
 * with an interactive pointer/touch X-Ray Lens that inspects the neural material map or original photo!
 */

type SemanticMaterialClass = 'portrait' | 'water' | 'architecture' | 'organic' | 'atmosphere';
declare const SEMANTIC_MATERIAL_CLASSES: readonly SemanticMaterialClass[];
interface MaterialMap {
    readonly width: number;
    readonly height: number;
    /** Softmax probability map [0..1] for each of the 5 semantic classes (each `Float32Array(width * height)`). */
    readonly portrait: Float32Array;
    readonly water: Float32Array;
    readonly architecture: Float32Array;
    readonly organic: Float32Array;
    readonly atmosphere: Float32Array;
    /** Argmax class index (`0..4`) per pixel. */
    readonly dominant: Uint8Array;
    /** Scene-wide percentage breakdown (`0..1`) of each material. */
    readonly coverage: Readonly<Record<SemanticMaterialClass, number>>;
}
interface MaterialArtDirectorOptions extends KitOptions {
    /** Image URL, `HTMLImageElement`, or `HTMLCanvasElement` (default: first `<img>` inside `element`). */
    source?: string | HTMLImageElement | HTMLCanvasElement | null;
    /** Rendering mode: `'art'` (5-material automatic art direction), `'xray'` (semantic material map), or `'split'`. Default `'art'`. */
    mode?: 'art' | 'xray' | 'split';
    /** Interactive cursor/touch lens: `'xray'` (reveals neural material segmentation under cursor), `'photo'` (reveals original photo), or `'none'`. Default `'xray'`. */
    lens?: 'xray' | 'photo' | 'none';
    /** Color richness (`0` = archival monochrome print, `1` = full editorial color). Default `0.85`. */
    color?: number;
    /** Analysis grid size (`32..64`). Default `48`. */
    resolution?: number;
}
interface MaterialArtDirectorHandle extends KitHandle<MaterialArtDirectorOptions> {
    readonly materials: MaterialMap | null;
    /** Captures the current art-directed artwork as a PNG data URL. */
    exportPng(): string;
    refresh(): void;
}
/**
 * Pure zero-dependency on-device 5-material neural segmentation (`MaterialArtNet`, 3.1 KB int8).
 * Predicts per-pixel probabilities for `portrait`, `water`, `architecture`, `organic`, and `atmosphere` in ~2 ms.
 */
declare function inferMaterialMap(rgba: Uint8ClampedArray, width: number, height: number): MaterialMap;
/**
 * Mounts a Semantic-Material "Art-Director" WebGL2 canvas inside `element`.
 * Automatically segments any photograph into 5 semantic materials (`portrait`, `water`,
 * `architecture`, `organic`, `atmosphere`) in ~2 ms and blends 5 bespoke Asciify rendering styles at 120fps.
 */
declare function materialArtDirector(element: HTMLElement, options?: MaterialArtDirectorOptions): MaterialArtDirectorHandle;

type LightFieldPresetId = "winged" | "knot" | "nautilus";

/**
 * Breakthrough #3: Interactive 3D Character Light-Field (`glyphLightField`, `buildPhotoLightField`).
 *
 * Turns ANY user photograph (via on-device 3.1 KB `SpatialMicroNet` 3D depth + surface normals +
 * foreground subject isolation) OR GPU-compiled 360° ambient-occluded sculptures (`winged`, `knot`,
 * `nautilus`) into an interactive, rotatable 3D character light-field rendered in ONE 120fps WebGL2
 * instanced draw call with hardware Z-buffer occlusion — zero Three.js, zero `.glb` files.
 */

type LightFieldMark = 'ascii' | 'braille' | 'sextant' | 'dots';

interface LightFieldCloud {
    readonly count: number;
    /** Flattened `count * 3` 3D positions in `[-1..1]`. */
    readonly positions: Float32Array;
    /** Flattened `count * 3` unit surface normals in `[-1..1]`. */
    readonly normals: Float32Array;
    /** Flattened `count * 3` ambient-occluded RGB colors in `[0..1]`. */
    readonly colors: Float32Array;
    /** True for 2.5D photo reliefs (clamps yaw to ±58° so the front/sides stay framed cleanly). */
    readonly relief?: boolean;
}
interface GlyphLightFieldOptions extends KitOptions {
    /** Any photograph URL, `HTMLImageElement`, or `HTMLCanvasElement` to lift into an interactive 3D character relief! */
    source?: string | HTMLImageElement | HTMLCanvasElement | null;
    /** Built-in GPU-compiled 360° 3D sculpture: `'winged' | 'knot' | 'nautilus'`. Used when `source` & `cloud` are unset. */
    preset?: LightFieldPresetId;
    /** Optional custom 3D point/splat cloud (overrides `source` and `preset`). */
    cloud?: LightFieldCloud | null;
    /** Surface glyph mark: `'ascii' | 'braille' | 'sextant' | 'dots'`. Default `'ascii'`. */
    mark?: LightFieldMark;
    /** Background hex color. Default `'#09090c'`. */
    background?: string;
    /** Automatic gentle 3D orbit speed (`0` = still). Default `0.4`. */
    autoSpin?: number;
    /** Initial camera yaw in radians. */
    yaw?: number;
    /** Initial camera pitch in radians. */
    pitch?: number;
    /** Relative glyph size multiplier (`0.5..2.0`). Default `1.0`. */
    glyphScale?: number;
    /** Enable mouse & 1-finger touch 3D orbit dragging. Default `true`. */
    interactive?: boolean;
    /** Grid density for photo-to-3D extrusion (`36..72`). Default `54`. */
    photoDensity?: number;
}
interface GlyphLightFieldHandle extends KitHandle<GlyphLightFieldOptions> {
    /** Sets the 3D orbit camera angles directly (radians). */
    setOrbit(yaw: number, pitch: number): void;
    /** Switches to a GPU-compiled 360° 3D sculpture preset. */
    setPreset(preset: LightFieldPresetId): void;
    /** Lifts any photograph/logo into a live rotatable 3D character light-field. */
    setSource(source: string | HTMLImageElement | HTMLCanvasElement | null): void;
    /** Captures the current 3D frame as a crisp PNG data URL. */
    exportPng(): string;
    readonly splatCount: number;
}
/** Unpacks a GPU-compiled 360° 3D Gaussian-Glyph light-field preset into float arrays (<0.2 ms). */
declare function unpackLightFieldPreset(preset: LightFieldPresetId): LightFieldCloud;
/**
 * Pure zero-dependency Photo-to-3D Light-Field builder (`SpatialMicroNet` 3D depth + normals + subject mask).
 * Converts any RGBA image buffer into a structured, non-overlapping 3D sculptural character point cloud (<4 ms).
 */
declare function buildPhotoLightField(rgba: Uint8ClampedArray, width: number, height: number, options?: {
    depthScale?: number;
    aspect?: number;
}): LightFieldCloud;
/**
 * Mounts an interactive 3D Character Light-Field canvas inside `element`.
 * Works with ANY user photograph (`source`) via on-device 3D depth extrusion, OR built-in 360° sculptures (`preset`).
 */
declare function glyphLightField(element: HTMLElement, options?: GlyphLightFieldOptions): GlyphLightFieldHandle;

/**
 * Breakthrough #4: "Spider-Verse" Flow-Locked Video & Camera ASCII Stabilizer.
 *
 * Estimates fast local 2D motion vectors between consecutive video/camera frames (<0.4 ms),
 * advects the previous frame's glyphs along surface motion, and applies GPU-calibrated
 * edge-and-motion-aware hysteresis (`FLOW_LOCK_PARAMS`) so moving subjects carry their
 * characters smoothly across frames instead of boiling like noisy static.
 *
 * Renders full-color Studio-grade Optical ASCII with subtle backdrop glow, supports `<video>`,
 * live webcam (`enableWebcam()`), smooth panning photography (`image`), and live side-by-side
 * Naive vs Flow-Locked comparison (`compareSplit`).
 */

interface FlowLockedTrackerOptions {
    /** Character ramp ordered dark -> bright. Default `' .:-=+*#%@'`. */
    charset?: string;
    /** Base hysteresis margin. Default: GPU-optimized `FLOW_LOCK_PARAMS.baseMargin`. */
    baseMargin?: number;
    /** Extra stability along sharp edges. Default: GPU-optimized `FLOW_LOCK_PARAMS.edgeSlope`. */
    edgeSlope?: number;
    /** Motion-speed hysteresis boost. Default: GPU-optimized `FLOW_LOCK_PARAMS.motionBoost`. */
    motionBoost?: number;
    /** Enable optical-flow advection (`false` = naive frame-by-frame ASCII for A/B benchmarking). Default `true`. */
    flowLock?: boolean;
}
interface FlowLockedStepResult {
    readonly cols: number;
    readonly rows: number;
    readonly indices: Uint8Array;
    readonly lines: readonly string[];
    readonly flowX: number;
    readonly flowY: number;
    readonly churnPct: number;
}
interface FlowLockedTracker {
    step(cellLuma: Float32Array): FlowLockedStepResult;
    reset(): void;
}
/** Pure zero-dependency Flow-Locked temporal ASCII tracker (works in Node, workers, and browsers). */
declare function createFlowLockedTracker(cols: number, rows: number, options?: FlowLockedTrackerOptions): FlowLockedTracker;
interface FlowLockedAsciiOptions extends KitOptions {
    /** Live `<video>` or `<canvas>` source (or call `enableWebcam()` for live camera!). */
    source?: HTMLVideoElement | HTMLCanvasElement | null;
    /** Optional photograph URL/element rendered with a smooth cinematic camera pan when no `<video>` is bound. */
    image?: string | HTMLImageElement | null;
    /** Character columns (36..120). Default `84`. */
    cols?: number;
    /** Character ramp. Default `" .'`^,:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"`. */
    charset?: string;
    /** Render in true source RGB color (`true`) or crisp monochrome `ink` (`false`). Default `true`. */
    color?: boolean;
    /** Foreground ink hex (when `color: false`). Default `'#f2eee6'`. */
    ink?: string;
    /** Background hex. Default `'#09090c'`. */
    background?: string;
    /** Compare mode (`true` = left side Naive Flickering ASCII vs right side Flow-Locked ASCII). Default `false`. */
    compareSplit?: boolean;
    /** Enable/disable FlowLock stabilization. Default `true`. */
    flowLock?: boolean;
    /** Optional callback receiving live telemetry (`churnPct`, `naiveChurnPct`, `flowX`, `flowY`). */
    onMetrics?: (m: {
        churnPct: number;
        naiveChurnPct: number;
        flowX: number;
        flowY: number;
    }) => void;
}
interface FlowLockedAsciiHandle extends KitHandle<FlowLockedAsciiOptions> {
    /** Attaches a live `<video>` or `<canvas>` source. */
    setSource(source: HTMLVideoElement | HTMLCanvasElement | null): void;
    /** Enables the visitor's live webcam stream directly with Flow-Locked ASCII! */
    enableWebcam(): Promise<boolean>;
    /** Stops an active webcam stream and returns to the previous source/image. */
    stopWebcam(): void;
    /** Sets FlowLock on/off. */
    setFlowLock(enabled: boolean): void;
    /** Captures the current stabilized ASCII frame as a PNG data URL. */
    exportPng(): string;
}
/**
 * Mounts a live Studio-grade Flow-Locked Video & Camera ASCII canvas inside `element`.
 * Stabilizes `<video>`, live webcam streams, and panning scenes with optical-flow glyph advection.
 */
declare function flowLockedAscii(element: HTMLElement, options?: FlowLockedAsciiOptions): FlowLockedAsciiHandle;

/**
 * Breakthrough #5:
 *   5A. Dual-Reality Light/Dark Optical Illusion (`toDualRealityGrid`, `dualRealityField`)
 *       — One single transparent glyph/pixel layer that reveals Image A on a Light background
 *         and a completely different Image B on a Dark background (exact GPU-verified dual-polarity
 *         `(inkLum, alpha)` solver with 1.000 reconstruction correlation on both polarities!).
 *   5B. Variable-Font "Readable Manifesto" Photo Typography (`variableCopyField`)
 *       — Real, selectable, readable copy (brand manifesto, source code, poetry) whose per-letter
 *         continuous variable-font weight (`wght 120..900`) & calibrated perceptual opacity sculpts
 *         any photograph at 120fps.
 */

interface DualRealityCell {
    readonly ch: string;
    /** Perceptual grayscale ink value in [0..255]. */
    readonly ink: number;
    /** Alpha opacity in [0..1]. */
    readonly alpha: number;
}
interface DualRealityGrid {
    readonly cols: number;
    readonly rows: number;
    readonly cells: readonly DualRealityCell[];
    /** Export a single standalone transparent SVG that shows Image A on white & Image B on black! */
    toSvg(options?: {
        fontFamily?: string;
        cellW?: number;
        cellH?: number;
        mode?: 'blocks' | 'ascii';
    }): string;
}
interface DualRealityGridOptions {
    /** Number of character columns (24..160). Default `72`. */
    cols?: number;
    /** Character aspect ratio height/width. Default `1.85`. */
    cellAspect?: number;
    /** Polarity split point in [0.42..0.60]. Default: GPU-calibrated `0.56`. */
    split?: number;
    /** Light backdrop luminance in [0.85..1.0]. Default `0.96`. */
    lightGround?: number;
    /** Dark backdrop luminance in [0.0..0.15]. Default `0.04`. */
    darkGround?: number;
    /** Glyph ramp from sparse to dense. Default `' .:-=+*#%@'`. */
    charset?: string;
}
/**
 * Pure headless solver for Dual-Reality Light/Dark Optical Illusions.
 * Computes the exact transparent `(ink, alpha)` value per cell so the SAME single artwork
 * displays `rgbaLight` when placed on a light backdrop and `rgbaDark` on a dark backdrop.
 */
declare function toDualRealityGrid(rgbaLight: Uint8ClampedArray, rgbaDark: Uint8ClampedArray, width: number, height: number, options?: DualRealityGridOptions): DualRealityGrid;
type DualRealityBackdropMode = 'split' | 'light' | 'dark' | 'checker';
interface DualRealityFieldOptions extends KitOptions {
    /** Image revealed when viewed on a Light (`#ffffff`) surface. */
    lightSource: string | HTMLImageElement | HTMLCanvasElement;
    /** Image revealed when viewed on a Dark (`#000000`) surface. */
    darkSource: string | HTMLImageElement | HTMLCanvasElement;
    /** Rendering style: `'optical'` (high-res pixel-accurate dual-polarity layer) or `'ascii'` (pure ASCII glyphs masked by exact dual-polarity optics). Default `'optical'`. */
    style?: 'optical' | 'ascii';
    /** Backdrop proof mode: `'split'` (draggable Light/Dark backdrop), `'light'` (full white), `'dark'` (full black), or `'checker'` (Photoshop transparency grid proving it is ONE PNG). Default `'split'`. */
    backdropMode?: DualRealityBackdropMode;
    /** Optional surface labels on split/full backdrops (`true` by default so the illusion is immediately self-explanatory). */
    labels?: boolean;
    /** Label for the Light-surface image. Default `'Light mode'`. */
    lightLabel?: string;
    /** Label for the Dark-surface image. Default `'Dark mode'`. */
    darkLabel?: string;
    /** Initial backdrop polarity (`0` = pure Dark Mode revealing Image B, `1` = pure Light Mode revealing Image A). Default `0.5` (interactive split). */
    polarity?: number;
    /** Split wipe mode (`true` = split curtain showing Light left & Dark right over the SAME foreground canvas!). Default `true`. */
    splitView?: boolean;
    /** Interactive drag/pointer moves the Light/Dark backdrop curtain. Default `true`. */
    interactive?: boolean;
}
interface DualRealityFieldHandle extends KitHandle<DualRealityFieldOptions> {
    /** Switches backdrop proof mode (`'split' | 'light' | 'dark' | 'checker'`) without touching the foreground PNG layer! */
    setBackdropMode(mode: DualRealityBackdropMode): void;
    /** Sets the backdrop polarity (`0` = Dark Mode, `1` = Light Mode) without touching the foreground layer! */
    setPolarity(v: number): void;
    /** Sets the split-curtain position (`0..1`) showing Light Mode on the left and Dark Mode on the right. */
    setSplit(v: number): void;
    /** Exports the exact single-layer transparent Dual-Reality illusion as a copy-pasteable SVG. */
    exportSvg(): string;
    /** Exports the exact single-layer transparent Dual-Reality illusion as a ready-to-share PNG data URL (works on GitHub, Discord, Slack & Light/Dark sites!). */
    exportPng(): string;
}
/**
 * Mounts an interactive Dual-Reality Light/Dark Optical Illusion inside `element`.
 * Proves mathematically & visually that ONE single transparent foreground layer reveals
 * Image A on a Light surface and Image B on a Dark surface simply by changing the backdrop behind it.
 */
declare function dualRealityField(element: HTMLElement, options: DualRealityFieldOptions): DualRealityFieldHandle;
interface VariableCopyFieldOptions extends KitOptions {
    /** Source photo (`string` URL, `HTMLImageElement`, or `HTMLCanvasElement`). */
    source: string | HTMLImageElement | HTMLCanvasElement;
    /** Real readable copy (brand manifesto, source code, poetry) repeated across the photo. */
    text?: string;
    /** Number of character columns (36..120). Default `68`. */
    cols?: number;
    /** Surface polarity: `'dark'` (light ink on obsidian) or `'light'` (obsidian ink on pure paper). Default `'dark'`. */
    theme?: 'dark' | 'light';
    /** Tint characters with the photograph's true RGB color (`true`) or crisp monochrome ink (`false`). Default `true`. */
    color?: boolean;
    /** Font family supporting variable weight (`wght` 100..900). Default `'Inter, "Geist", system-ui, sans-serif'`. */
    fontFamily?: string;
    /** Interactive reading spotlight that boosts weight/clarity under cursor or finger. Default `true`. */
    interactive?: boolean;
}
interface VariableCopyFieldHandle extends KitHandle<VariableCopyFieldOptions> {
    /** Updates the readable copy sculpting the photograph without reloading the image. */
    setText(text: string): void;
    /** Exports the current Variable-Font artwork as a crisp PNG data URL. */
    exportPng(): string;
    /** Exports real, selectable, copy-pasteable standalone HTML + CSS variable-font markup! */
    exportHtml(): string;
    /** Returns the current plain readable text string. */
    readonly text: string;
}
/**
 * Mounts a Variable-Font "Readable Manifesto" Photo Typography canvas inside `element`.
 * Every character of real readable prose continuously modulates its variable-font stroke weight
 * (`wght 120..900`) and GPU-calibrated perceptual opacity to sculpt any photograph at 120fps.
 */
declare function variableCopyField(element: HTMLElement, options: VariableCopyFieldOptions): VariableCopyFieldHandle;

/**
 * Foveated Neural Quadtree & Double-Strike Intaglio ASCII (`inferSaliencyField`, `toFoveatedAscii`, `foveatedAscii`).
 *
 * Uses `SaliencyQuadNet` (~3.1 KB int8, distilled offline on Colab L4 from `facebook/dinov2-small`
 * multi-head visual attention + perceptual detail energy across 1,200 real photos; held-out detail
 * Pearson `r = 0.9391`) to adaptively subdivide any image into 3 hierarchical typographic scales:
 *   - **Coarse (4×)** — large, calm Swiss-editorial characters in negative space / sky / shadows
 *   - **Mid (2×)**    — transitional structural typography along forms and contours
 *   - **Fine (1×)**   — razor-sharp microscopic typography + sub-pixel Double-Strike Intaglio overprint
 *                       right on eyes, faces, architecture arches, and high-salience detail!
 *
 * Zero runtime ML dependencies. Works headlessly in Node/Edge (`toFoveatedAscii` -> SVG/HTML)
 * and interactively in browsers (`foveatedAscii` -> live pointer foveation + PNG/SVG/HTML export).
 */

interface SaliencyField {
    readonly width: number;
    readonly height: number;
    /** DINOv2-distilled visual attention / fixation saliency in [0..1]. */
    readonly saliency: Float32Array;
    /** Multi-scale perceptual detail complexity in [0..1]. */
    readonly detail: Float32Array;
    /** Combined foveation importance score in [0..1]. */
    readonly importance: Float32Array;
}
interface FoveatedGlyph {
    /** Normalized top-left X coordinate in [0..1]. */
    readonly x: number;
    /** Normalized top-left Y coordinate in [0..1]. */
    readonly y: number;
    /** Normalized cell width in [0..1]. */
    readonly w: number;
    /** Normalized cell height in [0..1]. */
    readonly h: number;
    /** Hierarchy tier: `0` = coarse (4×), `1` = mid (2×), `2` = fine (1×). */
    readonly tier: 0 | 1 | 2;
    /** Primary character glyph. */
    readonly ch: string;
    /** Optional Double-Strike Intaglio secondary character glyph. */
    readonly overprintCh: string | null;
    /** RGB color `[0..255]`. */
    readonly r: number;
    readonly g: number;
    readonly b: number;
    /** Perceived luminance [0..1]. */
    readonly luma: number;
}
interface FoveatedAsciiOptions {
    /** Number of coarse base columns (8..28). Fine cells subdivide to `4 × coarseCols`. Default `18`. */
    coarseCols?: number;
    /** Character cell aspect ratio (height / width). Default `1.55`. */
    cellAspect?: number;
    /** Visual mode: `'foveated'` (3-tier Quadtree + overprint) or `'intaglio'` (uniform fine Double-Strike letterpress). Default `'foveated'`. */
    mode?: 'foveated' | 'intaglio';
    /** Double-Strike Intaglio overprint opacity (`0..0.9`). Default: GPU-calibrated `0.58`. */
    overprint?: number;
    /** Mid-tier subdivision threshold (`0.1..0.7`). Default: GPU-calibrated `0.24`. */
    midThreshold?: number;
    /** Fine-tier subdivision threshold (`0.25..0.85`). Default: GPU-calibrated `0.46`. */
    fineThreshold?: number;
    /** Optional interactive focus point `[nx, ny]` in `[0..1]` that boosts local subdivision under cursor/finger. */
    focus?: readonly [number, number] | null;
    /** Character ramp from sparse to dense. */
    charset?: string;
    /** Color mode: `'source'` (photo RGB) or `'mono'`. Default `'source'`. */
    colorMode?: 'source' | 'mono';
    /** Ground theme: `'dark'` or `'light'`. Default `'dark'`. */
    theme?: 'dark' | 'light';
}
interface FoveatedAsciiResult {
    readonly width: number;
    readonly height: number;
    readonly glyphs: readonly FoveatedGlyph[];
    readonly counts: {
        readonly coarse: number;
        readonly mid: number;
        readonly fine: number;
        readonly total: number;
    };
    /** Export crisp infinite-resolution vector SVG with true multi-scale `<text>` typography! */
    toSvg(opts?: {
        width?: number;
        height?: number;
        fontFamily?: string;
        background?: string;
    }): string;
    /** Export standalone selectable HTML with true multi-scale typographic hierarchy! */
    toHtml(opts?: {
        width?: number;
        height?: number;
        fontFamily?: string;
        background?: string;
    }): string;
}
/**
 * Pure zero-dependency on-device DINOv2-distilled visual saliency inference (`SaliencyQuadNet`, 3.1 KB int8).
 * Predicts where human eyes fixate vs calm negative space in ~1.8 ms (works in Node, workers, and browsers).
 */
declare function inferSaliencyField(rgba: Uint8ClampedArray, width: number, height: number): SaliencyField;
/**
 * Pure headless Multi-Scale Foveated Quadtree + Double-Strike Intaglio ASCII solver.
 * Works in Node, Edge workers, CLI, and browsers with zero DOM or ML dependencies.
 */
declare function toFoveatedAscii(rgba: Uint8ClampedArray, width: number, height: number, options?: FoveatedAsciiOptions): FoveatedAsciiResult;
interface FoveatedAsciiComponentOptions extends KitOptions, FoveatedAsciiOptions {
    /** Image URL, `HTMLImageElement`, or `HTMLCanvasElement` (default: first `<img>` inside `element`). */
    source?: string | HTMLImageElement | HTMLCanvasElement | null;
    /** Interactive cursor/touch focus lens that dynamically refines quadtree resolution where you point! Default `true`. */
    interactive?: boolean;
}
interface FoveatedAsciiHandle extends KitHandle<FoveatedAsciiComponentOptions> {
    readonly latest: FoveatedAsciiResult | null;
    exportPng(): string;
    exportSvg(): string;
    exportHtml(): string;
    refresh(): void;
}
/**
 * Mounts an interactive Multi-Scale Foveated Neural Quadtree + Double-Strike Intaglio ASCII canvas inside `element`.
 * Move cursor or finger to shift the neural foveation focus live; export crisp vector SVG, HTML, or Retina PNG.
 */
declare function foveatedAscii(element: HTMLElement, options?: FoveatedAsciiComponentOptions): FoveatedAsciiHandle;

/**
 * Single-Context Virtualized Infinite GPU ASCII Canvas Engine (`infiniteAsciiCanvas`).
 *
 * Solves the 1,000+ artboard / 10 GB media-library scaling problem (like Figma & pen.dev):
 *   1. ONE single shared WebGL2 context — never hits the browser's 16-WebGL-context crash limit.
 *   2. Spatial frustum culling (`queryVisibleArtboards`) — O(visible) draw calls even with 10,000 boards.
 *   3. Strict LRU GPU VRAM texture pool (`maxVramMb`) — streams textures asynchronously only when
 *      visible, deduplicates shared URLs, and evicts off-screen textures so 10 GB+ asset libraries
 *      stay safely inside ~64–128 MB VRAM with zero OOM crashes.
 *   4. Unlimited FPS native refresh loop (120Hz / 240Hz ProMotion — zero artificial frame cap)
 *      with zoom-adaptive LOD and 5 native GPU shader styles (`foveated`, `intaglio`, `ascii`,
 *      `sextant`, `living`).
 */

type InfiniteCanvasStyle = 'mercury' | 'prism' | 'foil' | 'silk' | 'foveated' | 'intaglio' | 'ascii' | 'sextant' | 'living';
interface InfiniteArtboard {
    readonly id: string;
    /** World-space X position (CSS px at zoom = 1). */
    x: number;
    /** World-space Y position (CSS px at zoom = 1). */
    y: number;
    /** World-space width. */
    width: number;
    /** World-space height. */
    height: number;
    /** Image URL, blob URL, `HTMLImageElement`, or `HTMLCanvasElement`. */
    source: string | HTMLImageElement | HTMLCanvasElement;
    /** Per-artboard GPU ASCII style. Default `'foveated'`. */
    style?: InfiniteCanvasStyle;
    /** Optional display label. */
    label?: string;
}
interface InfiniteCanvasStats {
    /** Measured live frames per second (native monitor refresh — uncapped). */
    readonly fps: number;
    /** Rolling GPU/JS frame draw duration in milliseconds. */
    readonly frameMs: number;
    /** Number of artboards currently intersecting the camera viewport. */
    readonly visibleBoards: number;
    /** Total virtualized artboards registered on the infinite plane. */
    readonly totalBoards: number;
    /** Number of unique textures currently resident in GPU VRAM. */
    readonly residentTextures: number;
    /** Estimated resident GPU texture memory in MB (strictly bounded by `maxVramMb`). */
    readonly vramMb: number;
    /** Current camera zoom factor (`0.04..6.0`). */
    readonly zoom: number;
}
interface InfiniteCanvasOptions extends KitOptions {
    /** Initial list of artboards on the infinite plane (supports 1 to 10,000+ boards!). */
    boards: readonly InfiniteArtboard[];
    /** Canvas ground color. Default `'#09090c'`. */
    background?: string;
    /** Subtle architectural dot grid on the infinite plane. Default `true`. */
    grid?: boolean;
    /** Maximum resident GPU texture VRAM budget in MB (LRU evicts oldest off-screen textures). Default `96`. */
    maxVramMb?: number;
    /** Maximum decoded texture edge in pixels (keeps memory ultra-lean for 10 GB libraries). Default `1024`. */
    maxTextureDim?: number;
    /** Initial camera zoom (`0.04..6.0`). Default `'fit'` (auto-frames cleanly). */
    initialZoom?: number | 'fit';
    /** Callback when user clicks an artboard (or empty space -> `null`). */
    onSelect?: (board: InfiniteArtboard | null) => void;
    /** Live performance & VRAM budget telemetry callback (~4×/sec). */
    onStats?: (stats: InfiniteCanvasStats) => void;
}
interface InfiniteCanvasHandle extends KitHandle<InfiniteCanvasOptions> {
    /** Replaces all artboards on the infinite canvas. */
    setBoards(boards: readonly InfiniteArtboard[]): void;
    /** Appends one or more new artboards (e.g., dropped user images) and optionally focuses the first. */
    addBoards(boards: readonly InfiniteArtboard[], focusFirst?: boolean): void;
    /** Changes the GPU style of one artboard (or ALL artboards if `id` is omitted). */
    setStyle(style: InfiniteCanvasStyle, id?: string): void;
    /** Smoothly pans & zooms the camera to frame a specific artboard. */
    focusBoard(id: string): void;
    /** Smoothly frames the entire artboard collection (or a clean cluster view for 1,000+ boards). */
    fitAll(): void;
    /** Sets camera position & zoom directly. */
    setCamera(x: number, y: number, zoom: number): void;
    /** Zooms smoothly by a multiplier around viewport center (e.g. `1.35` or `0.74`). */
    zoomBy(factor: number): void;
    /** Captures the current WebGL2 viewport as a Retina PNG data URL. */
    exportPng(): string;
    /** Current selected artboard ID (if any). */
    readonly selectedId: string | null;
    /** Latest performance & VRAM telemetry snapshot. */
    readonly stats: InfiniteCanvasStats;
}
interface ViewportRect {
    readonly minX: number;
    readonly minY: number;
    readonly maxX: number;
    readonly maxY: number;
}
/**
 * Pure O(N) / spatial-culled viewport intersection query (exported for benchmarking & unit testing).
 * Filters 1,000–10,000+ virtualized boards down to ONLY those intersecting the live camera frustum.
 */
declare function queryVisibleArtboards<T extends {
    x: number;
    y: number;
    width: number;
    height: number;
}>(boards: readonly T[], view: ViewportRect, margin?: number): T[];
/**
 * Pure testable LRU VRAM budget tracker.
 * Guarantees resident GPU texture memory never exceeds `maxBytes` even across 10 GB+ asset sets.
 */
declare class LruVramTracker<T> {
    private readonly maxBytes;
    private readonly onEvict?;
    private readonly entries;
    private totalBytes;
    private clock;
    constructor(maxBytes: number, onEvict?: ((key: string, value: T) => void) | undefined);
    get bytes(): number;
    get size(): number;
    get(key: string): T | undefined;
    has(key: string): boolean;
    set(key: string, value: T, bytes: number): void;
    private evictIfNeeded;
    clear(): void;
}
/**
 * Mounts a Figma / pen.dev-class Single-Context Virtualized Infinite GPU ASCII Canvas inside `element`.
 * Effortlessly pans, zooms, culls, and renders 1,000+ artboards / 10 GB+ lazy-paged media libraries
 * at unlimited monitor refresh rate inside ONE single WebGL2 context.
 */
declare function infiniteAsciiCanvas(element: HTMLElement, options: InfiniteCanvasOptions): InfiniteCanvasHandle;

/**
 * Physically-Based 3D Beveled Optical Material Typography Engine (`luxuryField`).
 *
 * Four luxury optical materials that treat EVERY ASCII character as a sculpted 3D micro-object
 * using a real normal-mapped beveled glyph atlas (`createBeveledGlyphAtlasTexture`), fused with
 * macro 3D surface normals computed in real time on the GPU (~0.18 ms/frame, locked 120–240 FPS):
 *   - `'mercury'` : Liquid Mercury Chrome (Cook-Torrance GGX molten silver + dual studio softboxes)
 *   - `'prism'`   : Prismatic Crystal Glass (Cauchy R/G/B optical refraction & crystal caustics)
 *   - `'foil'`    : 24K Gold Foil Deboss (Recessed cotton-rag paper + Ward anisotropic hot-stamped gold)
 *   - `'silk'`    : Kinetic Silk (Grid-free GPU structure-tensor contour-flowing micro-typography)
 */

type LuxuryMaterial = 'mercury' | 'prism' | 'foil' | 'silk';
declare const LUXURY_MATERIALS: readonly {
    readonly id: LuxuryMaterial;
    readonly label: string;
    readonly summary: string;
}[];
interface LuxuryFieldOptions extends KitOptions {
    /** Image URL, `HTMLImageElement`, `HTMLVideoElement`, or `HTMLCanvasElement`. */
    source: string | HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;
    /** Physical optical material. Default `'mercury'`. */
    material?: LuxuryMaterial;
    /** Logical glyph cell width in CSS px (`6..24`). Default `9`. */
    cellSize?: number;
    /** Light ground (`'light'`) or obsidian gallery ground (`'dark'`). Default `'dark'`. */
    theme?: 'dark' | 'light';
    /** Optional accent/foil tint hex (e.g. `'#d8b464'` for champagne gold or `'#d8dce6'` for platinum). */
    tint?: string;
    /** Specular / refraction optical intensity (`0.2..2.0`). Default `1.15`. */
    intensity?: number;
    /** Enable interactive pointer / touch studio light tracking. Default `true`. */
    interactive?: boolean;
}
interface LuxuryFieldHandle extends KitHandle<LuxuryFieldOptions> {
    /** Instantly switches physical optical material with zero shader recompile. */
    setMaterial(material: LuxuryMaterial): void;
    /** Replaces the source photograph or canvas cleanly. */
    setSource(source: LuxuryFieldOptions['source']): void;
    /** Moves the virtual 3D studio key light (`0..1`, `0..1`). */
    setLight(x: number, y: number): void;
    /** Exports the current high-DPI WebGL2 frame as a crisp PNG data URL. */
    exportPng(): string;
}
/** 64-step perceptually ordered glyph ramp built for 3D beveled sculpture. */
declare const LUXURY_GLYPH_RAMP: readonly string[];
declare function materialToId(m?: LuxuryMaterial): number;
/**
 * Mounts a zero-lag single-pass WebGL2 Physically-Based Optical Typography surface
 * (`mercury`, `prism`, `foil`, `silk`) inside `element`.
 */
declare function luxuryField(element: HTMLElement, options: LuxuryFieldOptions): LuxuryFieldHandle;

interface ElementSourceOptions {
    /** Source pixels per CSS pixel. A field samples a few pixels per cell, so 1 (the default) is plenty; 2 for small type. */
    scale?: number;
    /**
     * 'auto' (default) draws the element's real pixels where the browser supports HTML-in-Canvas and the element is the child of
     * a `<canvas layoutsubtree>`; otherwise, and with 'painted', it paints a likeness: boxes, borders, media blocks and each
     * word of text where the browser laid it out.
     */
    mode?: 'auto' | 'painted';
    /** Called after each new frame of the source, for example to `redraw()` a field that reads it. */
    onFrame?: () => void;
}
interface ElementSource {
    /** The source: pass it to a field with `live: true` (`mountGlyphField(c, { source: s.canvas, live: true })`). */
    readonly canvas: HTMLCanvasElement;
    /** 'native' when the element's real pixels are drawn, 'painted' for the likeness. */
    readonly mode: 'native' | 'painted';
    /** Draws the element again now. Both modes also redraw on their own when the element changes. */
    update(): void;
    destroy(): void;
}
/** True when this browser can draw HTML into a canvas (the WICG HTML-in-Canvas API, behind a flag in Chromium for now). */
declare function supportsHtmlInCanvas(): boolean;
/**
 * Turns a live element into a source for a glyph field, so a card, a form or a whole view can be drawn in characters, and
 * kept in step as it changes. For the element's real pixels, place it as the only child of a `<canvas layoutsubtree>` (the
 * canvas then shows the element, still interactive, and is the source); the element is drawn on every paint the browser
 * reports. Anywhere else, or where the API is missing, it paints a likeness of the element on a canvas of its own, again
 * when the element's size, content or attributes change.
 * @experimental Follows the HTML-in-Canvas API, which is still changing in browsers; see STABILITY.md.
 */
declare function elementSource(element: HTMLElement, options?: ElementSourceOptions): ElementSource;

interface WordmarkOptions extends KitOptions {
    /** The word drawn. Default the element's own text, which stays in the DOM, transparent, for selection and screen readers. */
    text?: string;
    /** The face it is set in. Default a serif: `Georgia, "Times New Roman", serif`. */
    font?: string;
    /** Default 600. */
    fontWeight?: number;
    /** Height of the 1800 px wide canvas the word is set on. A shorter one sets the word larger in a wide element. Default 520. */
    artHeight?: number;
    /** The canvas's accessible name when the word is not the element's own text. Default the word. */
    label?: string;
    /**
     * The word gathers out of scattered pieces: `visible` once as it scrolls into view (over `duration`), `scroll` with scroll
     * position, scattering again as it leaves. Off under reduced motion. Default off.
     */
    assemble?: 'visible' | 'scroll' | false;
    /** Ms the `visible` assembly takes. Default 1400. */
    duration?: number;
}
interface WordmarkHandle extends KitHandle<WordmarkOptions> {
    /** Sets the word again, as large as fits. */
    setText(text: string): void;
    readonly text: string;
}
/** A name or a word set in characters, with a trail under the pointer. */
declare function wordmark(element: HTMLElement, options?: WordmarkOptions): WordmarkHandle;

interface AsciiVideoOptions extends KitOptions {
    /** A video URL, or a `<video>` element. Default the first `<video>` inside the element, which is hidden while the field draws it. */
    src?: string | HTMLVideoElement;
    /** Starts playing at once. Default true, or false when the visitor prefers reduced motion, which shows the first frame. */
    autoplay?: boolean;
    /** An image URL shown before the first frame is drawn, and in place of the video while it is paused under reduced motion. */
    poster?: string;
    /** The canvas's accessible name. Default `Video, drawn in characters`. */
    label?: string;
    /** Enable optical-flow glyph advection to cut temporal flicker on moving video & camera feeds. Default `false`. */
    flowLock?: boolean;
    /** Render in true source RGB color when `flowLock` is enabled. Default `true`. */
    color?: boolean;
}
interface AsciiVideoHandle extends KitHandle<AsciiVideoOptions> {
    /** Plays when paused, pauses when playing; returns whether it now plays. */
    toggle(): boolean;
    readonly playing: boolean;
}
/**
 * A video drawn in characters, muted and looping, with play and pause. Without WebGL2 the video itself plays in the element,
 * with the poster until it starts.
 */
declare function asciiVideo(element: HTMLElement, options?: AsciiVideoOptions): AsciiVideoHandle;

interface ArtPanelOptions extends KitOptions {
    /** An image URL or element. Default the first `<img>` inside the panel, which is hidden while the field draws it. */
    image?: string | HTMLImageElement;
    /** A brand mark or caption over the art to keep clear, in a soft rectangle. */
    clear?: HTMLElement | false;
    /** Crop focus for the cover fit, 0–1 on each axis. Default `{ x: 0.5, y: 0.4 }`. */
    focus?: {
        x: number;
        y: number;
    };
    /** The canvas's accessible name. Default the image's `alt`, else hidden as decoration. */
    label?: string;
}
interface ArtPanelHandle extends KitHandle<ArtPanelOptions> {
    /** Sends a ring through the art from an element (the submit button), a viewport point or the centre. Default strength 1. */
    pulse(from?: Element | {
        x: number;
        y: number;
    }, strength?: number): void;
    /** While on, a lit band crosses the art again and again, characters climbing the ramp as it passes: a request is running. */
    shimmer(on: boolean): void;
}
/** The sign-in page's art panel: an image drawn in characters, with a trail, pulses for form events and a shimmer while it waits. */
declare function artPanel(element: HTMLElement, options?: ArtPanelOptions): ArtPanelHandle;

interface PricingGlowOptions extends KitOptions {
    /** A saving, such as `−25%`, set large in dots in the open space above the price. Default none. */
    saving?: string | null;
    /** The price element the open space ends at. Default the card's `[data-price]`. */
    price?: Element | string;
    /** The face the saving is set in. Default `600 … "Geist", Arial, sans-serif`. */
    font?: string;
}
interface PricingGlowHandle extends KitHandle<PricingGlowOptions> {
    /** A lit band crosses the card once, the halftone redrawn behind it. */
    sweep(): Promise<void>;
    /** Shows a saving (or none) in dots: the band sweeps the old art out and the new one in. */
    saving(text: string | null): Promise<void>;
    /** Sends a ring through the halftone from an element, such as the plan's button. Default strength 1.6. */
    pulse(from?: Element | {
        x: number;
        y: number;
    }, strength?: number): void;
}
/** The recommended plan's halftone glow: light from the corner, a lantern under the pointer, and the yearly saving set in dots. */
declare function pricingGlow(element: HTMLElement, options?: PricingGlowOptions): PricingGlowHandle;

type VoicePalette = 'mono' | 'brand' | ShaderPaletteName | readonly string[];
type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'done' | 'error';
type VoiceMode = 'silk' | 'dots' | 'ascii' | 'braille';
type VoiceStyle = 'silk' | 'moon' | 'ripple' | 'drape' | 'topographic' | 'ribbon' | 'zine';
type VoiceAudio = false | null | HTMLMediaElement | MediaStream | AnalyserNode;
interface VoiceOrbOptions extends KitOptions {
    /** `mono` draws in crisp matte charcoal & luminous alabaster (coral on error); any named shader palette (`aurora`, `ember`, `cobalt`, `wrapped-acid`, `wrapped-solar`, `cyanotype`, `riso-vermilion`, `phosphor`, `editorial-ink`, `brand`) or custom hex stops tint the 3D sphere and its built-in volumetric aura glow. Default `aurora`. */
    palette?: VoicePalette;
    /** Surface mark: `'silk'` (liquid glass sphere), `'dots'` (3D floating micro-dots), `'braille'` (3D floating 2x4 Braille pins), or `'ascii'` (3D optical glyph sphere). Default `'silk'`. */
    mode?: VoiceMode;
    /** Procedural 3D pattern or Fibonacci sculpture: `'silk'`, `'moon'` (3D Fibonacci crescent sphere), `'ripple'` (3D displaced standing-wave sphere), `'drape'` (3D pleated cloth dome), `'topographic'`, `'ribbon'`, or `'zine'`. Default `'silk'`. */
    style?: VoiceStyle;
    /** Optional Web Audio source (`HTMLMediaElement`, `MediaStream`, or `AnalyserNode`) synced live to the orb. */
    audio?: VoiceAudio;
    /** The starting level, 0–1. Default 0. */
    level?: number;
    /** Swell the element by up to 10% with the level (sets `scale`). It also sets `--ascii-level` either way. Default true. */
    swell?: boolean;
}
interface VoiceOrbHandle extends KitHandle<VoiceOrbOptions> {
    /** The voice's loudness, 0–1. The orb follows it with a fast attack and a slower release. */
    level(value: number): void;
    /** Listening: the orb follows `level()` (or the microphone). */
    listen(): void;
    /** Thinking: a slow low hum while the reply is worked out. Stops the microphone. */
    think(): void;
    /** Speaking: active acoustic bloom while the assistant replies. Stops the microphone. */
    speak(): void;
    /** Done: the level falls away over 420ms. Stops the microphone. */
    done(): void;
    /** Error: shifts cleanly into a calm coral alert pulse. Stops the microphone. */
    error(): void;
    /** Back to rest. Stops the microphone. */
    idle(): void;
    /** Asks for the microphone (only now) and listens to it. Resolves false when it is unavailable or refused. */
    mic(): Promise<boolean>;
    readonly state: VoiceState;
    /** The level the orb is drawing now, after smoothing. */
    readonly current: number;
}
declare const VOICE_PALETTES: Record<ShaderPaletteName | 'brand', readonly string[]>;
/** A voice orb of characters that swells with the voice, hums while thinking and settles when done. */
declare function voiceOrb(element: HTMLElement, options?: VoiceOrbOptions): VoiceOrbHandle;

interface CommandPaletteOptions extends KitOptions {
    /** The button that opens the palette. Blocks fly out of it on open and back into it on close. */
    trigger?: HTMLElement | null;
    /** The search field inside the palette. Default: its first `input`. */
    input?: string;
    /** The command rows. Default `[role="option"]`. */
    rows?: string;
    /** Start open. Default: open unless the palette has the `hidden` attribute. */
    open?: boolean;
    /** ⌘K / Ctrl+K toggles the palette from anywhere on the page; `false` turns it off. Default `'k'`. */
    hotkey?: string | false;
    /** Wire arrow keys, Home, End, Enter, Escape, pointer hover, outside clicks and `aria-selected`. Default true. */
    manage?: boolean;
    /** Close after a command runs. Default true. */
    closeOnRun?: boolean;
    /** Called when a row is chosen with Enter or a click. */
    onRun?: (index: number, row: HTMLElement) => void;
    /** Called after the palette opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** A highlight that glides behind the selected row. `false` when your rows style `aria-selected` themselves. Default true. */
    highlight?: boolean;
    /** Rows that carry the AI signature: a sweep of characters runs through their highlight while selected. Default `[data-ai]`. */
    ai?: string;
}
interface CommandPaletteHandle extends KitHandle<CommandPaletteOptions> {
    /** Condenses the palette out of the trigger. `focus` moves focus to the input (default true). */
    open(focus?: boolean): void;
    /** Dissolves the palette back into the trigger. */
    close(): void;
    toggle(): void;
    /** Moves the selection; the highlight glides to the row. */
    select(index: number): void;
    /** Runs a row as if it were clicked. */
    run(index?: number): void;
    readonly isOpen: boolean;
    readonly selected: number;
}
/**
 * A command palette that condenses out of its trigger in blocks of characters and dissolves back into it. A highlight glides
 * between rows, rows that a search brings in resolve out of characters, and an AI row's highlight carries a sweep of characters.
 */
declare function commandPalette(panel: HTMLElement, options?: CommandPaletteOptions): CommandPaletteHandle;

interface SlideToConfirmOptions extends KitOptions {
    /** Called once the slide completes, by drag, fling, Enter, Space, End or `confirm()`. */
    onConfirm?: () => void;
    /** The handle. Default: the track's `[role="slider"]`, else its first child element. */
    thumb?: string;
    /** Text that fades as the thumb travels. Default `[data-label]`. */
    label?: string;
    /** Where the fill condenses into a ring and check. Default: the middle of the track. */
    mark?: HTMLElement | null;
    /** How far, 0–1, a release must reach to confirm. Default 0.9. */
    threshold?: number;
    /** Ms after confirming before the slider resets itself; 0 keeps it confirmed until `reset()`. Default 0. */
    resetAfter?: number;
    /** The ink the field eases to on success: a CSS colour or custom property. Default `--ascii-success`. */
    color?: string;
}
interface SlideToConfirmHandle extends KitHandle<SlideToConfirmOptions> {
    /** Completes the slide as if dragged to the end. */
    confirm(): void;
    /** Springs back to the start, unconfirmed. */
    reset(): void;
    readonly confirmed: boolean;
}
/**
 * Slide to confirm: characters fill the track behind the thumb as it travels; on completion the fill condenses into a disc,
 * opens into a ring and a check draws inside it while the ink eases to the success colour.
 */
declare function slideToConfirm(track: HTMLElement, options?: SlideToConfirmOptions): SlideToConfirmHandle;

type LikeMark = 'heart' | 'save';
interface LikeBurstOptions extends KitOptions {
    /** The shape that bursts: a heart or a bookmark. Default `heart`. */
    kind?: LikeMark;
    /** The icon inside the button the burst grows from and lands back in. Default: its first `svg`. */
    icon?: string;
    /** Clicking toggles `aria-pressed`, bursting on and loosening off. `false` leaves clicks to you. Default true. */
    manage?: boolean;
    /** Nothing is drawn above this element's bottom edge, so the burst never covers the copy above the button. */
    limit?: HTMLElement | null;
    /** CSS pixels the field reaches past the button on every side. Default 40; set at mount. */
    outset?: number;
    /** `under` (default) draws between the button's background and its content, so the count and label stay crisp over the sparks; `over` draws above everything. Set at mount. */
    layer?: 'over' | 'under';
    /** Called after a click toggles the button. */
    onChange?: (pressed: boolean) => void;
}
interface LikeBurstHandle extends KitHandle<LikeBurstOptions> {
    /** The pop: the mark springs out of the icon in characters, an outline rolls out, sparks fly, and it lands back in the icon. */
    burst(): void;
    /** The soft undo: the filled mark loosens, sinks and thins out. */
    undo(): void;
    /** Sets `aria-pressed`, bursting when it turns on and loosening when it turns off. */
    toggle(pressed?: boolean): void;
    readonly pressed: boolean;
}
/** A like or save button that pops its mark in characters on press and loosens it on undo. */
declare function likeBurst(button: HTMLElement, options?: LikeBurstOptions): LikeBurstHandle;

interface BlockChartOptions extends KitOptions {
    /** The bars, left to right. */
    values?: readonly number[];
    /** A name per bar, read by screen readers and passed to `onHover`. `set()` matches old and new bars by label, so shared bars glide into place. */
    labels?: readonly string[];
    /** The value the top of the plot stands for. Default: the largest value plus 4%. */
    max?: number;
    /** How long bars grow, glide and resize, in ms. Default 560. */
    duration?: number;
    /** Grow the bars in the first time the chart comes into view. `false` draws them in place at once, as in a view that is swapped in. Default true. */
    intro?: boolean;
    /** Ms between bars growing. Default 45 for up to 7 bars, else 12. */
    stagger?: number;
    /** Formats values for the screen reader table. Default `toLocaleString()`. */
    format?: (value: number) => string;
    /** Called as the pointer or arrow keys move onto a bar, and with `null` when they leave. */
    onHover?: (index: number | null, value: number | null, label: string | null) => void;
}
interface BlockChartHandle extends KitHandle<BlockChartOptions> {
    /** New values (and labels); bars with a matching label glide and resize, new ones grow in, dropped ones sink away. */
    set(values: readonly number[], labels?: readonly string[]): void;
    /** Lights one bar and fades the rest, or `null` for the resting emphasis on the last bar. */
    highlight(index: number | null): void;
    readonly active: number | null;
    readonly values: readonly number[];
}
/** A bar chart drawn in columns of characters on a whole-cell grid: bars grow in staggered, the last is lit, hover lights one and fades the rest. */
declare function blockChart(element: HTMLElement, options?: BlockChartOptions): BlockChartHandle;

interface PageDissolveOptions extends KitOptions {
    /** Where the wave starts: an element (such as the tab that was clicked) or a point in the container's CSS pixels. Default: top centre. */
    origin?: HTMLElement | {
        x: number;
        y: number;
    } | null;
    /** Ms the old view takes to break up from the origin outward. Default 300. */
    dissolve?: number;
    /** Ms the new view takes to condense in behind it, from the same origin. Default 300. */
    condense?: number;
}
interface PageDissolveHandle extends KitHandle<PageDissolveOptions> {
    /**
     * The crisp view hands over to its own characters, a wave from `origin` breaks it up, `render` swaps the content underneath and the
     * new view condenses in behind the same wave, then hands back to crisp HTML. Swaps queue; each promise resolves once its view is crisp.
     */
    swap(render: () => void | Promise<void>, origin?: HTMLElement | {
        x: number;
        y: number;
    } | null): Promise<void>;
    readonly busy: boolean;
}
/** A page or panel transition: one wave of characters from where the user clicked carries the old view out and the next one in. */
declare function pageDissolve(container: HTMLElement, options?: PageDissolveOptions): PageDissolveHandle;

interface FloodOptions extends KitOptions {
    /**
     * The colour of the wave: `'prism'` (default) runs a spectrum across its crest, deeper on a light ground; `'ink'` draws it in the
     * component's ink, from your tokens; or two to six CSS colours or tokens, faintest first.
     */
    palette?: 'ink' | 'prism' | string[];
    /** Ms the pressed element holds a checker of characters before the wave leaves it. Default 90. */
    press?: number;
    /** Ms the wave's crest takes to cross the element from the origin. Default 260. */
    fill?: number;
    /** Ms the new state takes to resolve out from the origin behind the crest. Default 360. */
    resolve?: number;
    /** Ms the dotted trace left round the edge takes to drain. 0 for none. Default 900. */
    trace?: number;
    /** Red and blue split on the new state while it resolves, 0 to 1. Default 0.5. */
    split?: number;
    /** Where the wave starts: an element (the button pressed) or a point in the element's CSS pixels. Default: bottom centre. */
    origin?: HTMLElement | {
        x: number;
        y: number;
    } | null;
}
interface FloodHandle extends KitHandle<FloodOptions> {
    /**
     * The state change: a crest of characters runs out from `origin` and wipes the element's content, `render` swaps the content
     * once it is all covered, and the new state resolves out from the origin behind the crest with a red and blue split, leaving a
     * dotted trace round the edge that drains. Resolves once the HTML is whole again (the trace may still be draining). Swaps queue.
     */
    swap(render: () => void | Promise<void>, origin?: FloodOptions['origin']): Promise<void>;
    readonly busy: boolean;
}
/**
 * Asciify's state change for any card, button or panel. The pressed control turns to a checker of characters; a crest of
 * characters in a spectrum runs out from it and wipes the content; the content changes under it; the new state resolves out from
 * the press behind the crest with a red and blue split; and a dotted trace round the edge drains away. Ahead of the crest and
 * behind it the HTML stays crisp: only the crest is drawn. In the current look's characters, on light and dark grounds; under
 * reduced motion the content swaps at once. Experimental: its timings and the `prism` palette may be tuned in a minor release.
 */
declare function flood(element: HTMLElement, options?: FloodOptions): FloodHandle;

type WaveDirection = 'horizontal' | 'vertical' | 'radial';
type WavePalette = 'ink' | 'cyanotype' | 'vermilion' | 'brass' | 'phosphor' | 'glass' | 'prism' | 'cobalt' | 'ember' | string[];
type WaveMark = 'ascii' | 'bayer' | 'blue-noise' | 'glass' | 'glyph' | 'dot';
interface WaveTransitionOptions extends KitOptions {
    /** Wave sweep geometry across the container. Default `'horizontal'`. */
    direction?: WaveDirection;
    /** Reverse sweep direction (right-to-left or bottom-to-top). Default `false`. */
    reverse?: boolean;
    /**
     * Ink & caustic palette along the refracting liquid crest:
     * `'ink'` (Asciify editorial carbon/silver/bone), `'cyanotype'`, `'vermilion'`, `'brass'`,
     * `'phosphor'`, `'glass'`, `'prism'`, `'cobalt'`, `'ember'`, or 2–6 CSS colours. Default `'ink'`.
     */
    palette?: WavePalette;
    /**
     * Surface finish inside the liquid wave crest:
     * `'ascii'` (HiDPI monospace ASCII glyph refraction from the live font atlas — default),
     * `'bayer'` (64-level ordered Bayer 8×8 halftone refraction),
     * `'blue-noise'` (pattern-free photonic dither grain),
     * `'glass'` (pure smooth crystal liquid lens),
     * `'glyph'` (alias for `'ascii'`), or `'dot'` (micro-halftone dot screen).
     */
    mark?: WaveMark;
    /** Custom density-ordered character ramp for `'ascii'` / `'glyph'` marks. Default `' .·:-=+*#%@'`. */
    charset?: string;
    /** Character cell pitch in CSS pixels for `'ascii'` / `'glyph'` marks (7–18). Default `10`. */
    cellSize?: number;
    /** Total wave sweep duration in ms. Default `900`. */
    duration?: number;
    /** Width of the refractive lens swell (0.14–0.5). Default `0.26`. */
    band?: number;
    /** Curvature bow of the wavefront for horizontal/vertical sweeps (0–0.45). Default `0.24`. */
    curvature?: number;
    /** Organic liquid flow along the wavefront (0–1). Default `0.42`. */
    turbulence?: number;
    /** Snell's-law UV refraction bend strength (0–1). Default `0.78`. */
    refraction?: number;
    /** Progressive directional optical blur inside the wave swell (0–1). Default `0.58`. */
    blur?: number;
    /** Physical RGB Cauchy chromatic dispersion strength (0–1). Default `0.36`. */
    chromatic?: number;
    /** Specular Fresnel caustic highlight glow along the wave rim (0–1). Default `0.46`. */
    bloom?: number;
    /** Default origin for `'radial'` sweeps (an element or CSS pixel coordinates). */
    origin?: HTMLElement | {
        x: number;
        y: number;
    } | null;
}
interface WaveTransitionHandle extends KitHandle<WaveTransitionOptions> {
    /**
     * Captures the outgoing view at Retina DPR with exact DOM baseline calibration,
     * swaps to the incoming view via `render()`, and runs a continuous 60 fps HiDPI WebGL2
     * liquid-refraction shader that crystallizes into ASCII glyphs or Bayer8/blue-noise ink
     * along the curved wavefront — zero blank frames, zero layout shift.
     */
    swap(render: () => void | Promise<void>, override?: {
        direction?: WaveDirection;
        reverse?: boolean;
        origin?: HTMLElement | {
            x: number;
            y: number;
        } | null;
        palette?: WavePalette;
        mark?: WaveMark;
        charset?: string;
    }): Promise<void>;
    readonly busy: boolean;
}
/** Curated Asciify editorial & optical palettes (deep ink → mid tone → specular crest). */
declare const WAVE_PALETTES: {
    readonly ink: {
        readonly dark: readonly ["#262522", "#b8b3a8", "#f6f3ec"];
        readonly light: readonly ["#141312", "#524e47", "#f4f1ea"];
    };
    readonly cyanotype: {
        readonly dark: readonly ["#0f2d5e", "#589be8", "#e3f1ff"];
        readonly light: readonly ["#0b2554", "#2e6ec2", "#dceeff"];
    };
    readonly vermilion: {
        readonly dark: readonly ["#7d1f11", "#e8582a", "#ffe9db"];
        readonly light: readonly ["#6b190d", "#d9451c", "#fae8dc"];
    };
    readonly brass: {
        readonly dark: readonly ["#6e522c", "#ccaa6a", "#fff6e4"];
        readonly light: readonly ["#594120", "#a88342", "#faf0db"];
    };
    readonly phosphor: {
        readonly dark: readonly ["#0b3b21", "#2fd474", "#dcffea"];
        readonly light: readonly ["#09301b", "#1c9e54", "#d6f7e4"];
    };
    readonly glass: {
        readonly dark: readonly ["#9fb4cc", "#d8e4f2", "#ffffff"];
        readonly light: readonly ["#6c7a8c", "#b7c4d4", "#ffffff"];
    };
    readonly prism: {
        readonly dark: readonly ["#5b46e8", "#d94899", "#ff9f4a", "#fff6dc"];
        readonly light: readonly ["#4f3cd9", "#cc3385", "#eb7a28", "#fff2cc"];
    };
    readonly cobalt: {
        readonly dark: readonly ["#1d4ea8", "#5298f0", "#b8deff", "#f5faff"];
        readonly light: readonly ["#174294", "#3b82db", "#99c9fa", "#f0f7ff"];
    };
    readonly ember: {
        readonly dark: readonly ["#8f2c10", "#e0672b", "#f7b87e", "#fff3e6"];
        readonly light: readonly ["#7d240c", "#cf561f", "#eba365", "#fff0e0"];
    };
};
/**
 * Continuous HiDPI WebGL2 Asciify optical wave transition for screens, cards, tabs, and theme switches.
 * Captures outgoing & incoming real HTML views with exact alphabetic baseline calibration (zero shift),
 * then bends and crystallizes them through a curved ASCII glyph / Bayer 8×8 / Blue-Noise / Glass wavefront.
 */
declare function waveTransition(element: HTMLElement, options?: WaveTransitionOptions): WaveTransitionHandle;
declare const WAVE_TRANSITION_DEFAULTS: {
    direction: WaveDirection;
    reverse: boolean;
    palette: WavePalette;
    mark: WaveMark;
    charset: string;
    cellSize: number;
    duration: number;
    band: number;
    curvature: number;
    turbulence: number;
    refraction: number;
    blur: number;
    chromatic: number;
    bloom: number;
};

/**
 * Figures and icons on a dot grid: the numerals and marks of a status display, drawn as crisp SVG so they stay sharp at any
 * size and in any colour (`currentColor`). The same grid the characters live on, without the GPU.
 */
/** Marks: 7 by 7, a 13 by 13 seal whose check is cut out of the dots, and a 3 by 3 plus for a live line. */
declare const ICONS: {
    readonly seal: readonly ["...#######...", "..#########..", ".###########.", "##########.##", "#########..##", "##.#####..###", "##..###..####", "###..#..#####", "####...######", "#####.#######", ".###########.", "..#########..", "...#######..."];
    readonly plus: readonly [".#.", "###", ".#."];
    readonly check: readonly [".......", "......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."];
    readonly x: readonly [".......", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "......."];
    readonly alert: readonly ["...#...", "...#...", "...#...", "...#...", "...#...", ".......", "...#..."];
    readonly up: readonly ["...#...", "..###..", ".#.#.#.", "...#...", "...#...", "...#...", "...#..."];
    readonly spark: readonly ["...#...", "...#...", "..###..", "#######", "..###..", "...#...", "...#..."];
    readonly dot: readonly [".......", "..###..", ".#####.", ".#####.", ".#####.", "..###..", "......."];
};
type PixelIconName = keyof typeof ICONS;
interface DotMatrixOptions {
    /** CSS pixels from one dot's centre to the next. Default 4. */
    pitch?: number;
    /** Each dot's size as a share of the pitch, 0 to 1. Default 0.8. */
    dot?: number;
    /** 'round' dots (default) or 'square' pixels. */
    shape?: 'round' | 'square';
    /** Unlit dots drawn faintly behind the lit ones, 0 to 1. Default 0 (none). */
    ghost?: number;
    /** Spoken text. Default: the text itself (or the icon's name for an icon). */
    label?: string;
}
/**
 * Text on a 5 by 7 dot grid, as one SVG in `currentColor`: digits, `$ % + - / . , : ·`, a space and the letters A B C K M.
 * Other characters are left out. At the default pitch of 4 a figure stands 28px tall.
 */
declare function dotMatrix(text: string, options?: DotMatrixOptions): SVGSVGElement;
/**
 * A mark on the dot grid as one SVG in `currentColor`: check, x, alert, up, spark and dot (7 by 7), seal (13 by 13, the check
 * left unlit so it reads as dots, not a filled tile) and plus (3 by 3). Below a pitch of 3 the dots stop resolving.
 */
declare function pixelIcon(name: PixelIconName, options?: DotMatrixOptions): SVGSVGElement;
declare const DOT_MATRIX_CHARACTERS: string;

type CursorTrailStyle = 'trail' | 'wake' | 'water' | 'sparkle' | 'spray';
interface CursorTrailOptions extends KitOptions {
    /**
     * `trail` the ink trail of a kit field's `hover: 'trail'` (the wordmark's), `wake` a softer, wider band along the path, `water`
     * rings that spread from it, `sparkle` glints scattered along it, `spray` square patches of diagonal hatching sprayed round the
     * path (a drag draws a hairline selection box). Default `trail`.
     */
    style?: CursorTrailStyle;
    /** A named set or characters from empty to dense; the head of the trail takes the last one. `spray` switches to glyph patches. Default ` .:-=+*#%@`. */
    charset?: string;
    /** Cell width in CSS pixels. Default 9. */
    cellSize?: number;
    /** Ms a point of the path takes to fade out, for `wake`, `water` and `sparkle`. Default 800 (`water` 950). */
    life?: number;
    /**
     * The `trail` style's ink, as a kit field's `trail` setting. To match a field's trail exactly, `span` is that field's shorter
     * side and `cell` its longer side / 128, in CSS pixels. Defaults: the wordmark's strength 0.62 and radius 0.22, span 540, cell 15.
     */
    trail?: {
        strength?: number;
        radius?: number;
        span?: number;
        cell?: number;
    };
    /** Stacking order of the layer. Keep it under your dialogs and sticky header. Default 1000. */
    zIndex?: number;
    /** More elements to stay quiet over, as a selector, on top of inputs, dialogs and `[data-ascii-cursor-skip]`. */
    skip?: string;
    /**
     * Small monospaced coordinate tags (`412, 168`) at the newest patches and a selection box's corner: the ink's text on a
     * translucent wash of the ink (`--ascii-readout-text` overrides the text colour). Decoration, hidden from assistive technology.
     * Default false.
     */
    readout?: boolean;
    /**
     * For `spray`: patches a second that appear on their own across the viewport once the pointer has first moved, with now and
     * then a hairline selection box, so the page keeps a quiet working texture between moves. 0 for none. Default 0.
     */
    ambient?: number;
}
interface CursorTrailHandle extends KitHandle<CursorTrailOptions> {
    /** True while something is fading on screen. */
    readonly active: boolean;
    /** Drops everything on screen at once. */
    clear(): void;
}
/**
 * Characters that follow the pointer across the whole page: one fixed, click-through layer drawn by the shared GPU context. Nothing
 * is mounted until the pointer first moves, and nothing draws once the last character has faded, so a still pointer costs nothing.
 * Off on touch-only devices, under reduced motion and while the tab is hidden; quiet over inputs, dialogs and `[data-ascii-cursor-skip]`.
 */
declare function cursorTrail(options?: CursorTrailOptions): CursorTrailHandle;

interface GlobePoint {
    lat: number;
    lon: number;
}
interface GlobeMarker extends GlobePoint {
    /** Optional city or region label for accessible readouts and tooling. */
    label?: string;
    /** Optional hex accent colour for this marker's beacon and ring. */
    color?: string;
    /** Relative beacon scale (default 1). */
    size?: number;
}
interface GlobeArc {
    from: GlobePoint;
    to: GlobePoint;
    /** Optional hex accent colour for this great-circle route and traveling comet pulse. */
    color?: string;
}
type GlobeMode = 'dots' | 'ascii' | 'braille' | 'halftone' | 'mercury' | 'prism' | 'foil' | 'silk';
interface GlobeOptions extends KitOptions {
    /** Degrees a second the globe turns, eastward as the Earth does (land drifts right); negative turns it the other way, 0 holds it. Default 6. */
    speed?: number;
    /** Longitude facing the viewer at the start, in degrees. Default -30 (the Americas and the Atlantic). */
    lon?: number;
    /** Tilt toward the viewer in degrees; positive shows more of the north. Default 18. */
    tilt?: number;
    /** Where land is, as a tone from 0 to 1 (or a boolean) for a latitude and longitude in degrees. Default the built-in world map. */
    land?: (lat: number, lon: number) => number | boolean;
    /** Latitude and longitude lines every this many degrees; 0 for none. Default 15. */
    graticule?: number;
    /** Places marked with a bright pinpoint beacon and expanding radar ring. */
    points?: GlobePoint[];
    /** Rich markers (superset of `points` with optional `label`, `color`, and `size`). */
    markers?: GlobeMarker[];
    /** Explicit great-circle network arcs with animated traveling pulses. When omitted, `markers`/`points` connect in order. */
    arcs?: GlobeArc[];
    /** Luminous accent colour for markers, beacons, and network arcs (e.g. `'#78b7ff'`). */
    accent?: string;
    /** Atmospheric Fresnel rim glow intensity, 0 to 1. Default 0.8. */
    atmosphere?: number;
    /** High-level optical render mode: `'dots'` (crisp sphere dots), `'ascii'`, `'braille'`, or `'halftone'`. Default `'dots'`. */
    mode?: GlobeMode;
    /** How strongly the far side's land shows through the near side's ocean, 0 to 1. Default 0.22. */
    backside?: number;
    /** The globe's diameter as a share of the element's shorter side. Default 0.92. */
    size?: number;
    /** Drag to turn it, with a little momentum. Default true. */
    drag?: boolean;
    /** Read to assistive technology. Without one the globe is decoration. */
    label?: string;
    /**
     * `sphere` (default) sets the land's dots on the globe itself, in rows along the latitudes that crowd toward the rim, each dot
     * sized by how squarely it faces you, with hairline latitude and longitude lines. `field` draws the globe as tones through the
     * field's marks (`look.mark`), on the screen's own grid.
     */
    dots?: 'sphere' | 'field';
    /** For `dots: 'sphere'`: CSS pixels between neighbouring dots where the globe faces you. Default 2% of the radius, at least 3.2. */
    spacing?: number;
}
interface GlobeHandle extends KitHandle<GlobeOptions> {
    /** Turns the globe until `lon` (and `lat`, when given, through the tilt) faces the viewer. */
    rotateTo(lon: number, lat?: number): void;
    /** Smoothly focuses the camera on geographic `(lat, lon)` coordinates. */
    focus(lat: number, lon: number): void;
    /** Switches optical render mode live (`'dots' | 'ascii' | 'braille' | 'halftone'`). */
    setMode(mode: GlobeMode): void;
    /** The longitude facing the viewer now. */
    readonly lon: number;
    /** Active optical render mode. */
    readonly mode: GlobeMode;
}
/**
 * A 3D interactive optical globe drawn on Asciify's GPU field: supports Dots, ASCII, Braille, and Halftone modes,
 * draggable momentum rotation, geographic `focus(lat, lon)` / `rotateTo(lon, lat)`, custom `markers`, `arcs`, and `accent` glow.
 */
declare function globe(element: HTMLElement, options?: GlobeOptions): GlobeHandle;

/** What swims. A `school` is one shoal of small fish that move together; its `count` is how many fish are in it. */
type OceanKind = 'fish' | 'shark' | 'hammerhead' | 'manta' | 'jellyfish' | 'school';
declare const OCEAN_KINDS: readonly OceanKind[];
interface OceanCreature {
    kind: OceanKind;
    /** Multiplies the kind's own length, which follows the element's shorter side. Default 1. */
    size?: number;
    /** How many: individuals, or for a `school` the fish in it. Default 1 (a school 28). Scaled by `density`. */
    count?: number;
}
interface OceanOptions extends KitOptions {
    /** What swims. Default three sharks of different sizes, a hammerhead and two schools. */
    creatures?: OceanCreature[];
    /** Swimming pace, 0 holds everything; 1 is natural. Default 1. */
    speed?: number;
    /** Multiplies every count. Default 1. */
    density?: number;
    /** How far the depth layers go, 0 to 1: far creatures are smaller, fainter and slower. 0 puts everything on one plane. Default 0.35. */
    depth?: number;
    /** An ink per kind, as a CSS colour or theme token (`--brand`). Kinds without one use `ink`. Draws in source colour. */
    palette?: Partial<Record<OceanKind, string>>;
    /** `transparent` (default) or a CSS colour or token for the water behind the characters. */
    background?: string;
    /** The cursor scatters small fish and sharks turn to investigate it; a press sends a ripple. Default true. */
    interactive?: boolean;
    /** A press sends a ring through the field and scatters the fish near it. Default true; needs `interactive`. */
    ripples?: boolean;
    /** At the element's edges creatures turn back (`turn`, default) or swim out and come in on the other side (`wrap`). */
    edges?: 'turn' | 'wrap';
    /** The same seed always lays out and moves the same ocean. Default 1. */
    seed?: number;
    /** `under` (default) sits behind the element's content, as a background; `over` draws above it. */
    layer?: 'under' | 'over';
    /** Read to assistive technology. Without one the ocean is decoration. */
    label?: string;
    /** A colour the ink leans toward, 40%, as the reference's bluish-grey bodies: a CSS colour or token, or `false` for the plain ink. Default `#8a96b8`. Ignored with `palette`. */
    tint?: string | false;
    /** Sparse coloured letters, tinted tiles and white glints that twinkle across the bodies: `true` (default), `false`, or the share of lit tiles, up to 0.3. */
    accents?: boolean | number;
}
interface OceanHandle extends KitHandle<OceanOptions> {
    /** Adds creatures of a kind (a whole school for `school`); returns how many were added. */
    add(kind: OceanKind, options?: {
        size?: number;
        count?: number;
    }): number;
    /** Removes the most recently added creature of `kind` (or of any kind), a whole school at once. Returns whether one went. */
    remove(kind?: OceanKind): boolean;
    /** Creatures swimming now, every fish of a school counted. */
    readonly count: number;
}
/**
 * An ocean drawn as characters: fish, sharks, hammerheads, mantas, jellyfish and schools seen from above, each a procedural body
 * that swims with a travelling wave, steers, wanders and schools, in depth layers that are smaller and fainter the deeper they
 * swim. The cursor scatters small fish and sharks turn to investigate it; a press sends a ripple. It holds a still composition
 * under reduced motion, and pauses off screen and in a hidden tab.
 */
declare function ocean(element: HTMLElement, options?: OceanOptions): OceanHandle;

interface NavPillOptions extends Pick<KitOptions, 'reducedMotion'> {
    /** The items the pill moves between, inside the nav. Default `a`. */
    selector?: string;
    /** The pill's fill, a CSS colour or token. Default the nav's text colour at 16%. */
    color?: string;
    /** Room around an item's box, in CSS pixels: `[x, y]`. Default `[12, 6]`. */
    padding?: [number, number];
    /** Ms the pill takes to slide to the next item. Default 260. */
    duration?: number;
}
interface NavPillHandle {
    /** Moves the pill to an item (as hovering it does), or hides it with `null`. */
    to(item: Element | null): void;
    update(next: Partial<NavPillOptions>): void;
    destroy(): void;
}
/**
 * A soft pill behind a nav's links that slides from one to the next under the pointer and keyboard focus, and fades when the
 * pointer leaves: plain DOM and a CSS transition, no canvas. It sits behind the links in the nav's own stacking context.
 */
declare function navPill(nav: HTMLElement, options?: NavPillOptions): NavPillHandle;

/** A frame to morph through: an image URL or element, a canvas, a video, or a function that draws white-on-black each frame. */
type MorphSource = string | HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ((pen: CanvasRenderingContext2D, w: number, h: number, now: number) => void);
interface MorphFieldOptions extends KitOptions {
    /** The frames, in order. A function source animates every frame (a turning scene); the others are stills or video. */
    sources: MorphSource[];
    /** Ms each frame holds before the next morphs in. Default 4200. */
    hold?: number;
    /** Ms a morph takes. Default 750. */
    transition?: number;
    /**
     * A fine grid of small square dots on the element's ground under the stripes, as a printed hero's: `true` for the ink at 55%, or a CSS colour or
     * token. Set as the element's background image (restored on destroy). Default false.
     */
    grid?: boolean | string;
    /** Cycle through the frames on its own. Default true; off under reduced motion. */
    autoplay?: boolean;
    /** `cover` fills the element, cropping; `contain` fits inside it. Default `cover`. */
    fit?: 'cover' | 'contain';
    /** `under` sits below the element's content (a hero), `over` above it. Default `under`. */
    layer?: 'under' | 'over';
    /** Called as each morph starts, with the frame it is heading to: keep a caption or a counter ("2/5") in step. */
    onChange?: (index: number) => void;
    /** Read to assistive technology. Without one the field is decoration. */
    label?: string;
}
interface MorphFieldHandle extends KitHandle<MorphFieldOptions> {
    /** Morphs to the next frame. */
    next(): void;
    /** Morphs to frame `index`. */
    go(index: number): void;
    /** The frame showing, or being morphed to. */
    readonly index: number;
}
/**
 * Frames that morph into one another as the field's marks: by default diagonal engraved lines whose weight follows the tone, so
 * one picture's stripes thin away as the next one's thicken. Holds each frame, then cross-fades; idles between morphs unless a
 * frame is a video or a drawing function.
 */
declare function morphField(element: HTMLElement, options: MorphFieldOptions): MorphFieldHandle;

interface DitherLight {
    /** Centre as a share of the element's width and height; may lie outside 0..1 to light from past an edge. */
    x: number;
    y: number;
    /** Radius as a share of the element's longer side. Default 0.6. */
    radius?: number;
    /** Peak tone, 0 to 1. Default 1. */
    strength?: number;
    /** Height over width of the light's ellipse: below 1 a wide, low glow like a sunrise on the edge. Default 1. */
    aspect?: number;
}
interface DitherGradientOptions extends KitOptions {
    /** The lights the gradient is made of. Default one wide, low glow rising from just below the bottom edge. */
    lights?: DitherLight[];
    /**
     * The colour ramp the light runs through, faintest first and the core last: two to six CSS colours or tokens (`--brand`).
     * Default a warm ramp for the ground: ember to cream on a dark one, peach to flame on a light one. `false` draws in `ink` alone.
     */
    colors?: string[] | false;
    /** Tone of the ground between the lights, 0 to 1: how strongly the tick screen shows there. Default 0.14. */
    base?: number;
    /** How much the lights drift and breathe, 0 (still: draws once, then idles) to 1. Default 0.35. */
    motion?: number;
    /** How far the first light leans toward the pointer, as a share of the element; 0 for none. Default 0.05. */
    follow?: number;
    /** Strength of a soft light that trails the pointer across the element, 0 to 1; 0 for none. Default 0.4. */
    pointer?: number;
    /** `under` sits below the element's content (a hero's ground); `over` above it. Default `under`. */
    layer?: 'under' | 'over';
}
interface DitherGradientHandle extends KitHandle<DitherGradientOptions> {
    /** Replaces the lights; the next frame draws them. */
    setLights(lights: DitherLight[]): void;
}
/** Warm ramps, faintest light first: ember to cream on a dark ground, peach to flame on a light one. */
declare const DITHER_RAMPS: {
    readonly dark: readonly ["#3a0f04", "#9c2f0c", "#ee5f1c", "#ffa65a", "#ffdcab", "#fff8ec"];
    readonly light: readonly ["#ffe6d3", "#ffc394", "#ff9a57", "#ff7330", "#f2531a", "#d93d0b"];
};
/**
 * Soft lights drawn as a printed glow: a smooth wash through a warm colour ramp under a fine screen of upright ticks, each tick
 * stepping through its levels by an ordered dither, so the light reads crisp in the mid tones and melts into the wash at its core.
 * The lights drift and breathe slowly, the first leans toward the pointer and a soft light trails it. With `motion: 0` and the
 * pointer away it draws once and idles; reduced motion draws one still frame. A `charset` draws the same light in characters.
 */
declare function ditherGradient(element: HTMLElement, options?: DitherGradientOptions): DitherGradientHandle;

interface DitherImageOptions extends KitOptions {
    /** The image: a URL or an `<img>`. Default the first `<img>` inside, hidden while the field draws it. */
    src?: string | HTMLImageElement;
    /**
     * The brand's two tones: `[ground, ink]`, each a CSS colour or token. The ground fills the element under the marks; leave it
     * `'transparent'` to keep the element's own background. Default `['transparent', '--ascii-ink-strong']`.
     */
    tones?: [string, string];
    /**
     * The mark the image is drawn in: `bayer` (one gapped square a cell, empty, half or full by an ordered threshold, as pixel-dithered
     * brand art), `dither` (fine Bayer dots), `pixel`, `mosaic`, `dot`, `engraving`, `stipple`, … Default `bayer`.
     */
    mark?: FieldMark;
    /** Cell size in CSS px. Default 6. */
    cellSize?: number;
    /** `visible` develops the image in from blank when it scrolls into view, `scroll` ties that to scroll position, `none` shows it at once. Default `visible`. */
    reveal?: 'none' | 'visible' | 'scroll';
    /** Length of the `visible` reveal in ms. Default 1100. */
    duration?: number;
    /** Cover crop focus, 0 to 1 on each axis. Default the centre. */
    focus?: {
        x: number;
        y: number;
    };
    /** The canvas's accessible name. Default the image's `alt`. */
    label?: string;
}
interface DitherImageHandle extends KitHandle<DitherImageOptions> {
    /** Plays the reveal again from blank. */
    replay(): void;
}
/** An image drawn in a brand's two tones as ordered pixel squares, dither, dots or engraving, developing in as it scrolls into view. */
declare function ditherImage(element: HTMLElement, options?: DitherImageOptions): DitherImageHandle;

interface SwipeDeckOptions extends KitOptions {
    /** The cards, in order. Each card's first `img` is drawn in characters. Default `[data-card]`. */
    cards?: string;
    /** Start again from the first card after the last. Default true. */
    loop?: boolean;
    /** How far, as a share of the card's width, a release must travel to fling it. Default 0.4. */
    threshold?: number;
    /** Corner radius of the drawn cards, in CSS px. Default: the deck's own border radius. */
    radius?: number;
    /** CSS pixels the field reaches past the deck for the stack and the fling. Default 56; set at mount. */
    outset?: number;
    /** The element that receives `--ascii-lean`, such as the row holding your pass and keep buttons. Default the deck. */
    leanTarget?: HTMLElement | null;
    /** Called after a card leaves: `dir` is 1 for right (keep), -1 for left (pass). */
    onSwipe?: (dir: 1 | -1, index: number, card: HTMLElement) => void;
}
interface SwipeDeckHandle extends KitHandle<SwipeDeckOptions> {
    /** Flings the top card: 1 to the right, -1 to the left. Returns false at the end of a deck that does not loop. */
    next(dir?: 1 | -1): boolean;
    /** The index of the top card. */
    readonly index: number;
}
/** A deck of cards drawn in characters: drag or press the arrow keys to fling the top card, which breaks into rows of characters along the swipe. */
declare function swipeDeck(deck: HTMLElement, options?: SwipeDeckOptions): SwipeDeckHandle;

type CodeState = 'idle' | 'error' | 'success';
interface CodeInputOptions extends KitOptions {
    /** How many characters the code has. Default 6. */
    length?: number;
    /** `digits` keeps only 0–9; `alphanumeric` keeps letters too, upper-cased. Default `digits`. */
    accept?: 'digits' | 'alphanumeric';
    /** The cells. Missing cells are created as `span[data-cell]`. Default `[data-cell]`. */
    cells?: string;
    /** Called once every cell is filled and has resolved. Answer with `verify(ok)`. */
    onComplete?: (code: string) => void;
}
interface CodeInputHandle extends KitHandle<CodeInputOptions> {
    /** `true`: the digits gather into the middle and a check draws in a ring. `false`: they break up, the row shakes, and it clears. */
    verify(ok: boolean): void;
    /** Empties the code and returns to idle. */
    clear(): void;
    /** Enters a whole code, as a paste or an autofill would: the characters resolve one after another. */
    fill(code: string): void;
    readonly value: string;
    readonly state: CodeState;
}
/**
 * A one-time-code field: each digit resolves out of scattered characters, the caret is a breathing column of characters,
 * a wrong code breaks up and shakes, and a right one gathers into a check in a ring.
 */
declare function codeInput(element: HTMLElement, options?: CodeInputOptions): CodeInputHandle;

interface Toast {
    title: string;
    body?: string;
    /** A node (such as an inline SVG) or a short text shown in the icon tile. */
    icon?: Node | string;
    /** A button beside the text, such as Undo. Clicking it dismisses the toast too. */
    action?: {
        label: string;
        onClick: () => void;
    };
    /** Ms before it leaves on its own; 0 keeps it until dismissed. Default: the stack's `duration`. */
    duration?: number;
}
interface ToastStackOptions extends KitOptions {
    /** Toasts kept at once; the oldest dissolves when another arrives. Default 3. */
    max?: number;
    /** Ms a toast stays, unless pointed at or focused. 0 keeps every toast until dismissed. Default 6000. */
    duration?: number;
    /** Your own markup for a toast. Mark parts with `data-paint` (`strong`, `text`, `meta`, `tile`, `icon`, `none`) to set how they gather. */
    render?: (toast: Toast, id: number) => HTMLElement;
    /** Accessible name of the list. Default `Notifications`. */
    label?: string;
    /** @deprecated Ignored: toasts no longer draw anything round their edge at rest. */
    glint?: boolean;
    /** Drag a toast sideways to dismiss it; it breaks into characters that carry on the way it was thrown. Default true. */
    swipe?: boolean;
}
interface ToastStackHandle extends KitHandle<ToastStackOptions> {
    /** Adds a toast at the front, gathering out of scattered characters. Returns its id. */
    push(toast: Toast): number;
    /** Takes a toast out: it breaks into characters that drift away while the stack closes up behind it. */
    dismiss(id: number): void;
    /** Dismisses every toast. */
    clear(): void;
    /** Ids of the toasts shown, oldest first. */
    readonly toasts: number[];
}
/**
 * A stack of toasts: each one gathers out of scattered characters, the newest in front and the rest tucked behind,
 * fanning out while pointed at or focused. Dismissed toasts break into characters that drift up and away.
 */
declare function toastStack(container: HTMLElement, options?: ToastStackOptions): ToastStackHandle;

type ThinkingState = 'thinking' | 'streaming' | 'done';
type ThinkingIndicatorStyle = 'pulse' | 'matrix' | 'spectrum' | 'scan' | 'braille' | 'lattice' | 'wave' | 'orbit';
interface ThinkingOptions extends KitOptions {
    /** The status element: `Thinking…` while reasoning (with optical specular shimmer when `indicator` is mounted), then `Thought for 2s`. */
    label?: HTMLElement | null;
    /** Optional host element for Asciify's HiDPI optical reasoning field (`pulse`, `matrix`, `spectrum`, `scan`, plus legacy aliases `braille`, `lattice`, `wave`, `orbit`) — adapts seamlessly from inline badges to full-width edge-feathered darkroom ribbons. */
    indicator?: HTMLElement | null;
    /** Optional host element for live rolling chain-of-thought whispers pushed via `handle.thought(line)`. */
    thought?: HTMLElement | null;
    /** Optical style for `indicator`. Default `'pulse'`. */
    style?: ThinkingIndicatorStyle;
    /** Optional luminous peak accent for `indicator` wave crests (CSS color). */
    accent?: string;
    /** Specular light sweep across `label` while thinking (used when `indicator` is mounted). Default true. */
    shimmer?: boolean;
    /** The status texts. */
    labels?: {
        thinking?: string;
        done?: (seconds: number) => string;
    };
    /** Start thinking at once. Default true; false waits for `think()`. */
    start?: boolean;
    /** Ms between one word of the answer and the next fading in. Default 38. */
    stagger?: number;
    /** Ms one character of the label takes to roll through its glyphs and back. Default 520. */
    roll?: number;
    /** Ms between neighbouring characters as the wave runs across the label. Default 55. */
    wave?: number;
    /** Glyphs the label rolls through. Default `#%*+=-:`, or the `charset`'s characters when one is given. */
    glyphs?: string;
    /** Called on each state change; `seconds` is how long it thought, once known. For a status you render yourself. */
    onState?: (state: ThinkingState, seconds: number) => void;
    /** @deprecated The dot bands were removed in 4.17; ignored. */
    lines?: number;
    /** @deprecated The dotted rule was removed in 4.17; ignored. */
    rule?: boolean;
}
interface ThinkingHandle extends KitHandle<ThinkingOptions> {
    /** Clears the answer and thinks again, as for Regenerate. */
    think(): void;
    /** Updates the live rolling thought whisper inside `thought` while reasoning. */
    thought(line: string): void;
    /** Writes the answer, word by word, as the label settles. Pass a string or an async iterable of chunks. Resolves when it has settled. */
    stream(text: string | AsyncIterable<string>): Promise<void>;
    readonly state: ThinkingState;
}
/**
 * The thinking state of an assistant reply. While the model thinks, a wave runs through the status label: each letter in
 * turn rolls up through glyphs and lands back on itself, in the label's own font. When the answer starts, every letter rolls
 * once more into `Thought for 2s`, and the answer fades in word by word.
 */
declare function thinking(element: HTMLElement, options?: ThinkingOptions): ThinkingHandle;

type StreamState = 'idle' | 'streaming' | 'done' | 'stopped';
type StreamTextTransition = 'flicker' | 'roll' | 'decode' | 'ink' | 'shutter';
interface StreamTextOptions extends KitOptions {
    /** A precision optical caret after the last character: luminous while writing, calm at rest. Default true. */
    caret?: boolean;
    /** Ms a token's first character flickers before it resolves; each following character takes `stagger` ms more. Defaults 60 and 18. */
    settle?: number;
    stagger?: number;
    /** Called on every state change. */
    onState?: (state: StreamState) => void;
    /** Reasoning lines `reasoning()` keeps in view above the reply; older ones scroll up and fade. Default 2. */
    reasoningLines?: number;
    /**
     * How characters land.
     * - `ink`: flagship phototypeset optical exposure — real characters materialize seamlessly through a luminous pearl wavefront and precision laser beam caret with zero gibberish or layout shift.
     * - `shutter`: crisp aperture scanline reveal (`clip-path`) with a specular leading edge, inspired by native GPU text renderers.
     * - `decode`: refined Swiss optical Braille/ASCII micro-glyph frontier with zero highlight boxes and zero layout shift.
     * - `flicker`: a glyph cell flickers in a GPU overlay, then resolves into the letter.
     * - `roll`: each character rolls up through glyphs in a GPU overlay and settles on the crisp letter.
     * Default `flicker`.
     */
    transition?: StreamTextTransition;
    /** Render backtick-wrapped tokens (`` `code` ``) inside styled inline `<code>` spans that flow through the same optical wavefront. Default false. */
    inlineCode?: boolean;
    /** Accent color for the luminous optical write-head wavefront & precision caret under native transitions (`ink`, `shutter`, `decode`). */
    headColor?: string;
    /** Custom trailing caret glyph at rest under `transition: 'decode'` (default `'▌'`). */
    caretGlyph?: string;
    /** Ms one character exposes/decodes/rolls; each next character starts `stagger` ms later. Default 300. */
    roll?: number;
    /** Glyphs a character rolls or decodes through. Default `#%*+=-:`, or the `charset`'s characters when one is given. */
    glyphs?: string;
}
interface StreamTextHandle extends KitHandle<StreamTextOptions> {
    /** Appends a token: its characters land as flickering glyph cells that resolve into letters, left to right. */
    write(token: string): void;
    /** No more tokens: resolves once the last characters have landed. */
    done(): Promise<void>;
    /** Lands what has been written at once and stops. */
    stop(): void;
    /** Adds a line to the reasoning tail above the reply. The tail collapses once the reply is done or stopped. */
    reasoning(line: string): void;
    /** Clears the text and the reasoning for a new reply. */
    reset(): void;
    readonly state: StreamState;
    readonly text: string;
}
/**
 * Streamed text with an optical write head: supports flagship phototypeset exposure (`ink`), aperture scanline (`shutter`),
 * refined Swiss micro-glyph frontier (`decode`), and GPU cell overlays (`flicker`, `roll`). Real text lives in the DOM
 * from the first frame for selection and screen readers.
 */
declare function streamText(element: HTMLElement, options?: StreamTextOptions): StreamTextHandle;

interface CompareOptions extends KitOptions {
    /** The photo: a URL, or an `<img>` (one inside the element is used in place). */
    image: string | HTMLImageElement;
    /** Share of the frame showing the photo, from the left, 0–100. Default 50. */
    position?: number;
    /** The handle's accessible name. Default `Photo and ASCII split`, or your own handle's `aria-label`. */
    label?: string;
    /** Called as the split moves. */
    onChange?: (position: number) => void;
}
interface CompareHandle extends KitHandle<CompareOptions> {
    /** Moves the split; `glide` eases it there. */
    set(position: number, glide?: boolean): void;
    readonly position: number;
}
/**
 * A before and after slider: the photo on the left of the split and the same photo in characters, in its own colours,
 * on the right. Drag anywhere, or use the arrow keys, Page Up and Down, Home and End on the handle.
 */
declare function compare(element: HTMLElement, options: CompareOptions): CompareHandle;

interface AccordionImage {
    src: string;
    /** Read with the title as the panel's accessible name. */
    alt?: string;
    title?: string;
    meta?: string;
    /** Crop focus, 0–1 on each axis. Default the centre. */
    focus?: {
        x: number;
        y: number;
    };
}
interface AccordionOptions extends KitOptions {
    images: (string | AccordionImage)[];
    /** The panel open at first. Default 0. */
    open?: number;
    /** Ms a panel takes to settle open; the panels move on one critically damped spring, so a change mid-move carries its speed. Default 420. */
    duration?: number;
    /** Accessible name of the group. Default `Images`. */
    label?: string;
    onChange?: (index: number) => void;
}
interface AccordionHandle extends KitHandle<AccordionOptions> {
    /** Opens a panel; `focus` moves focus to it too. */
    select(index: number, focus?: boolean): void;
    readonly open: number;
}
/**
 * A strip of image panels: the open one shows its photo, the closed ones the same photos in characters. Pointing at,
 * pressing or focusing a panel opens it. Width, photo and caption all follow one spring per panel, so the characters and the photo
 * cross over without a gap and a change of mind mid-move carries on smoothly.
 */
declare function accordion(element: HTMLElement, options: AccordionOptions): AccordionHandle;

type DropState = 'empty' | 'developing' | 'done';
type DropPreview = 'ascii' | 'photo';
interface DroppedImage {
    file: File | null;
    src: string;
    width: number;
    height: number;
}
interface DropzoneOptions extends KitOptions {
    /** Called once an image has been accepted and drawn. */
    onImage?: (image: DroppedImage) => void;
    /** Called when a file is refused: not an image, or over `maxBytes`. */
    onError?: (message: string, file: File) => void;
    /** Largest file accepted, in bytes. Default 10 MB. */
    maxBytes?: number;
    /** Ms the image takes to develop in characters. Default 900. */
    develop?: number;
    /**
     * Preview mode once developed: `'ascii'` (default) renders live GPU characters; `'photo'` uses Asciify's
     * character ring & optical develop reveal during drag/upload, then resolves cleanly to the original un-asciified photo.
     */
    preview?: DropPreview;
    /** File name for `download()`. Default `<name>-ascii.png`. */
    filename?: string;
    /** Called on every state change (`empty`, `developing`, `done`) with the image's name, or '' when empty. */
    onState?: (state: DropState, name: string) => void;
    /** Optional async pre-processor (e.g. client-side HEIC/HEIF conversion to JPEG) before decoding the dropped file. */
    prepareFile?: (file: File) => Promise<Blob | File>;
}
interface DropzoneHandle extends KitHandle<DropzoneOptions> {
    /** Shows an image (a URL, Blob or File), developing it in characters. */
    setImage(src: string | Blob): Promise<void>;
    /** Switches preview live between `'ascii'` (GPU character art) and `'photo'` (sharp un-asciified original photo). */
    setPreview(mode: DropPreview): void;
    /** Back to the empty zone. */
    clear(): void;
    /** Opens the file picker. */
    pick(): void;
    /** Saves the image as drawn in characters, as a PNG. Resolves with the Blob, or null without the field or an image. */
    download(filename?: string): Promise<Blob | null>;
    readonly state: DropState;
    readonly preview: DropPreview;
}
/**
 * An image dropzone whose border is a quiet ring of characters that comes alive while a file is dragged over.
 * A dropped image opens out from the drop point in characters, in its own colours. Any element inside with `data-dropzone="pick"`, `"clear"`
 * or `"download"` is wired to that action. Without content of your own it adds a title, hint and Choose file button.
 */
declare function dropzone(element: HTMLElement, options?: DropzoneOptions): DropzoneHandle;

interface DisintegrateOptions extends KitOptions {
    /** Ms the characters take to drift away. Default 620. */
    duration?: number;
    /** Close the row's height once the characters are on their way. Default true. */
    collapse?: boolean;
    /** Remove the row from the DOM at the end. Default false: it is left hidden and collapsed, for your framework to remove. */
    remove?: boolean;
    /** The element the field is drawn over. Default the row's parent, so the characters can drift past the row's own box. */
    host?: HTMLElement;
}
/**
 * Deletes a row into characters: its text and icons become glyphs that thin out from the right and drift up and away,
 * while the row closes up. Resolves when it is done. Without WebGL2, or under reduced motion, the row closes at once.
 */
declare function disintegrate(row: HTMLElement, options?: DisintegrateOptions): Promise<void>;

type PullState = 'idle' | 'pulling' | 'refreshing' | 'done';
interface PullRefreshOptions extends KitOptions {
    /** Runs the refresh. The spinner turns until its promise settles. */
    onRefresh: () => unknown;
    /** The element that moves down with the pull. Default the first child. */
    content?: HTMLElement | null;
    /** Pull distance in px that triggers a refresh on release. Default 64. */
    threshold?: number;
    /** What a screen reader hears. */
    messages?: {
        refreshing?: string;
        done?: string;
        failed?: string;
    };
    /** A selector for the rows `onRefresh` added, such as `'[data-new]'`: they resolve in from characters as the content springs back. Each row is revealed once. */
    reveal?: string;
}
interface PullRefreshHandle extends KitHandle<PullRefreshOptions> {
    /** Refreshes as if pulled, for a Refresh button or a keyboard shortcut. */
    refresh(): Promise<void>;
    /** Resolves these rows in from characters: they appear as glyphs of their own text and media, then hand over to the HTML. */
    revealRows(rows: Iterable<Element>): void;
    readonly state: PullState;
}
/**
 * Pull to refresh: dragging the content down at the top draws a small ring of characters round in the gap, closing it at the
 * threshold with a small pop. Let go past it and the ring opens into a spinning arc while `onRefresh` runs, then draws a check and springs back.
 */
declare function pullRefresh(element: HTMLElement, options: PullRefreshOptions): PullRefreshHandle;

export { type AccordionHandle, type AccordionImage, type AccordionOptions, type ArtPanelHandle, type ArtPanelOptions, type AsciiVideoHandle, type AsciiVideoOptions, BEAM_PALETTES, type BeamHandle, type BeamMode, type BeamOptions, type BeamPalette, type BlockChartHandle, type BlockChartOptions, type ButtonLoadingHandle, type ButtonLoadingOptions, type ButtonState, type CodeInputHandle, type CodeInputOptions, type CodeState, type CommandPaletteHandle, type CommandPaletteOptions, type CompareHandle, type CompareOptions, type ContentField, type ContourFieldHandle, type ContourFieldOptions, type ContourTypographyMode, type CursorTrailHandle, type CursorTrailOptions, type CursorTrailStyle, DITHER_RAMPS, DOT_MATRIX_CHARACTERS, type DecodeHandle, type DecodeOptions, type DisintegrateOptions, type DitherGradientHandle, type DitherGradientOptions, type DitherImageHandle, type DitherImageOptions, type DitherLight, type DotMatrixOptions, type DropPreview, type DropState, type DroppedImage, type DropzoneHandle, type DropzoneOptions, type DualRealityBackdropMode, type DualRealityCell, type DualRealityFieldHandle, type DualRealityFieldOptions, type DualRealityGrid, type DualRealityGridOptions, type ElementSource, type ElementSourceOptions, type FloodHandle, type FloodOptions, type FlowLockedAsciiHandle, type FlowLockedAsciiOptions, type FlowLockedStepResult, type FlowLockedTracker, type FlowLockedTrackerOptions, type FoveatedAsciiComponentOptions, type FoveatedAsciiHandle, type FoveatedAsciiOptions, type FoveatedAsciiResult, type FoveatedGlyph, type GenerateState, type GlobeArc, type GlobeHandle, type GlobeMarker, type GlobeMode, type GlobeOptions, type GlobePoint, type GlyphLightFieldHandle, type GlyphLightFieldOptions, type ImageGenerateHandle, type ImageGenerateOptions, type ImageStream, type ImageUpdate, type InfiniteArtboard, type InfiniteCanvasHandle, type InfiniteCanvasOptions, type InfiniteCanvasStats, type InfiniteCanvasStyle, KitHandle, KitOptions, LUXURY_GLYPH_RAMP, LUXURY_MATERIALS, type LightFieldCloud, type LightFieldMark, type LightFieldPresetId, type LikeBurstHandle, type LikeBurstOptions, type LikeMark, type LivingStillFinish, type LivingStillHandle, type LivingStillOptions, LruVramTracker, type LuxuryFieldHandle, type LuxuryFieldOptions, type LuxuryMaterial, type MaterialArtDirectorHandle, type MaterialArtDirectorOptions, type MaterialMap, type MorphFieldHandle, type MorphFieldOptions, type MorphSource, type MotionField, type NavPillHandle, type NavPillOptions, OCEAN_KINDS, type OceanCreature, type OceanHandle, type OceanKind, type OceanOptions, type OdometerHandle, type OdometerOptions, type OrbState, PILL_TONES, type PageDissolveHandle, type PageDissolveOptions, type PillHandle, type PillOptions, type PillTone, type PixelIconName, type PricingGlowHandle, type PricingGlowOptions, type ProsodyAnalyzer, type ProsodyFrame, type PullRefreshHandle, type PullRefreshOptions, type PullState, SCRAMBLE_SCRIPTS, SEMANTIC_MATERIAL_CLASSES, type SaliencyField, type SemanticMaterialClass, type SemanticMorphHandle, type SemanticMorphMark, type SemanticMorphOptions, type SemanticPatchSet, ShaderPaletteName, type SilkVeilAudio, type SilkVeilClick, type SilkVeilDepthMap, type SilkVeilHandle, type SilkVeilHover, type SilkVeilMode, type SilkVeilOptions, type SilkVeilState, type SilkVeilVariant, type SkeletonBlock, type SkeletonHandle, type SkeletonOptions, type SlideToConfirmHandle, type SlideToConfirmOptions, type SpatialField, type SpatialRelightHandle, type SpatialRelightOptions, type StatusOrbHandle, type StatusOrbOptions, type StreamState, type StreamTextHandle, type StreamTextOptions, type StreamTextTransition, type SwipeDeckHandle, type SwipeDeckOptions, type TabsHandle, type TabsOptions, type ThinkingHandle, type ThinkingIndicatorStyle, type ThinkingOptions, type ThinkingState, type Toast, type ToastStackHandle, type ToastStackOptions, VOICE_PALETTES, type VariableCopyFieldHandle, type VariableCopyFieldOptions, type ViewportRect, type VoiceAudio, type VoiceMode, type VoiceOrbHandle, type VoiceOrbOptions, type VoicePalette, type VoiceState, type VoiceStyle, WAVE_PALETTES, WAVE_TRANSITION_DEFAULTS, type WaveDirection, type WaveMark, type WavePalette, type WaveTransitionHandle, type WaveTransitionOptions, type WordmarkHandle, type WordmarkOptions, accordion, analyzeContentPixels, artPanel, asciiVideo, beam, beamPalette, blockChart, buildPhotoLightField, buttonLoading, codeInput, commandPalette, compare, computeSemanticEmbedding, computeTangentField, contourField, createFlowLockedTracker, createProsodyAnalyzer, cursorTrail, decode, disintegrate, ditherGradient, ditherImage, dotMatrix, dropzone, dualRealityField, elementSource, fftBinsToLogMel16, flood, flowLockedAscii, foveatedAscii, globe, glyphLightField, imageGenerate, inferMaterialMap, inferMotionField, inferSaliencyField, inferSpatialField, infiniteAsciiCanvas, likeBurst, livingStill, luxuryField, materialArtDirector, materialToId, mergeDepthMapPixels, morphField, navPill, ocean, odometer, pageDissolve, pill, pixelIcon, pricingGlow, pullRefresh, queryVisibleArtboards, semanticMorph, silkVeil, skeleton, slideToConfirm, solveOptimalTransport, spatialRelight, statusOrb, streamText, supportsHtmlInCanvas, swipeDeck, tabs, thinking, toDualRealityGrid, toFoveatedAscii, toastStack, unpackLightFieldPreset, variableCopyField, voiceOrb, waveTransition, wordmark };
