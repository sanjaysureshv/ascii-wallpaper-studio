import { H as HoverScope } from './hover-guide-DdFnAnfU.cjs';

/**
 * Custom effects: a few lines of GLSL that a glyph field runs for every cell, every frame, alongside its own hovers. An effect
 * can move where a cell samples the picture (`displace`), and change its tone, its step along the charset and its ink (`shade`).
 * The field keeps everything else: the atlas, sizing, the pointer, clear zones, reduced motion and cleanup.
 */
/** Numeric parameters an effect reads as `params.<name>`. Up to eight per effect. */
type FieldEffectParams = Record<string, number>;
interface FieldEffectSpec<P extends FieldEffectParams = FieldEffectParams> {
    /** A name for errors and the devtools; letters, digits and dashes. */
    name: string;
    /** Starting values. Assign `effect.params.<name>` (or tween it with GSAP or Motion) and every field using the effect redraws. */
    params?: P;
    /**
     * GLSL run before the cell samples its source. Reads the inputs below and may write `at`, the vec2 position sampled
     * (the same 0–1 space as `uv`). Example: `at += (pointer - uv) * params.pull * pointerOn;`
     */
    displace?: string;
    /**
     * GLSL run after the field's own hovers and pulses, before its clear zones and vignette (so content stays readable).
     * May write `tone` (0–1), `glyph` (whole steps along the charset, added to the cell's own), `ink` (vec3, 0–1) with
     * `inkAmount` (0–1, how much of `ink` replaces the field's colour).
     */
    shade?: string;
    /** True when the effect moves on its own over `time`; the field then keeps drawing while motion is allowed. Default false. */
    animate?: boolean;
    /**
     * True when the effect reads 3D `depth`, `subject`, `normal`, or `depthAt(uv)` from the field's on-device neural spatial
     * map (`SpatialUNetV2`). Automatically runs once per source image (~3–5 ms, zero deps) and uploads `uDepthMap` to WebGL2.
     */
    depth?: boolean;
}
/**
 * The GLSL inputs every effect reads:
 * - `uv` vec2: the cell's centre, 0–1 across the field from its top-left corner.
 * - `cell` vec2: the cell's column and row.
 * - `aspect` float: field width over height. Multiply x offsets by it for round shapes.
 * - `time` float: seconds of field motion; it stands still under reduced motion and while paused.
 * - `pointer` vec2: the pointer in the same space as `uv`; `pointerOn` float 0–1 eases in when it arrives and out when it leaves.
 * - `color` vec3 (in `shade`): the source colour sampled for this cell, or the generated scene's.
 * - `motion` float: 1 when motion is allowed, 0 under reduced motion.
 * - `depth` float: 0–1 monocular 3D depth at this cell (when `depth: true` on effect or field; `0.5` otherwise).
 * - `subject` float: 0–1 foreground subject mask at this cell (when `depth: true`; `1.0` otherwise).
 * - `normal` vec3: unit 3D surface normal at this cell (when `depth: true`; `(0,0,1)` otherwise).
 * - `depthAt(vec2 uv)` vec4: `(depth, nx*0.5+0.5, ny*0.5+0.5, subject)` at any field UV (e.g. `depthAt(pointer)`).
 * - `hash(vec2)`, `noise(vec2)` and `fbm(vec2)`: the field's value noise, 0–1.
 */
interface FieldEffect<P extends FieldEffectParams = FieldEffectParams> {
    readonly name: string;
    /** Live parameters: setting one redraws every field that uses the effect. */
    readonly params: P;
    readonly displace: string;
    readonly shade: string;
    readonly animate: boolean;
    readonly depth: boolean;
    /** Called with a redraw function for each field that mounts the effect; returns the unsubscribe. Used by the field. */
    subscribe(redraw: () => void): () => void;
}
declare const MAX_FIELD_EFFECTS = 4;
declare const MAX_EFFECT_PARAMS = 8;
/**
 * Defines a custom field effect. Pass it to `mountGlyphField(canvas, { effects: [effect] })` or `field.update({ effects })`.
 * @experimental Its GLSL inputs and outputs may gain members in a minor release; see STABILITY.md.
 */
declare function defineFieldEffect<P extends FieldEffectParams = FieldEffectParams>(spec: FieldEffectSpec<P>): FieldEffect<P>;
/** How many recent presses an effect can read through `tapAt(i)`, newest last. */
declare const MAX_FX_TAPS = 4;

/**
 * The hovers and taps the field draws with shaders of their own, by name and apart from those shaders, so option parsing
 * (the field's, a background's, a JSON config's) can recognise them without loading the field.
 */
declare const SHADER_HOVERS: readonly ["gravity", "ripple", "scatter", "liquid-glass", "gold-burnish", "studio-light", "silk-fold"];
declare const SHADER_TAPS: readonly ["liquid-glass", "gold-bloom", "ink-drop", "silk-sweep", "glyph-decode"];
type ShaderHover = typeof SHADER_HOVERS[number];
type ShaderTap = typeof SHADER_TAPS[number];

/** Pure option handling for the GPU glyph field, kept free of DOM and WebGL so it can be tested in Node. */

type FieldColor = 'ink' | 'source';
type FieldFit = 'cover' | 'contain';
/**
 * Generated motion used when there is no media source. The later ones are the kit's background scenes: caustic light, drifting contour lines, aurora ribbons, water rings, a halo,
 * two interfering ring grids, a gradient mesh, falling streaks in three depths, and linked points.
 */
declare const FIELD_SCENES: readonly ["none", "flow", "orb", "drift", "swell", "caustics", "contour", "aurora", "ripple", "halo", "interference", "mesh", "cascade", "constellation", "topographic", "ribbon", "zine"];
type FieldScene = typeof FIELD_SCENES[number];
/**
 * What each cell draws. `glyph` draws characters from the atlas; `dot` draws a halftone: one circle per cell, its area
 * following the tone. The rest are the Studio's tile and print styles, drawn per cell from the cell's tone and colour:
 * tiles (`pixel`, `mosaic`, `lego`, `voxel`, `disco`, `hex`, `led`) fade with the tone in ink colour and stay solid in source
 * colour; `dither` lights whole cells through a 4x4 Bayer screen; `cmyk` separates the cell's colour into offset ink dots;
 * the print marks (`stipple`, `engraving`, `crosshatch`, `woodblock`, `risograph`, `pointillism`) carry the tone in their size.
 * `inlay` sets each character into a gapped tile whose shade follows the tone, dark letters in light tiles; faint cells keep
 * only a speck of a character and empty cells a hairline grid, so shapes read as solid inlaid bodies with frayed edges.
 * `tick` lays a smooth wash in the ink under a fine screen of short upright ticks stepped by an 8x8 Bayer screen, a printed glow.
 * `bayer` draws one gapped square a cell, empty, half or full by an 8x8 (64-level) ordered threshold (`dotScale` sets the square's share of the cell).
 * `blue-noise` draws a pattern-free 1-bit perceptual dither per cell using Interleaved Gradient Noise with no repeating grid artifacts.
 * Every mark but `dot` leaves empty the cells the charset would leave blank.
 */
declare const FIELD_MARKS: readonly ["glyph", "dot", "pixel", "mosaic", "lego", "voxel", "disco", "dither", "hex", "led", "cmyk", "stipple", "engraving", "crosshatch", "woodblock", "risograph", "pointillism", "inlay", "tick", "bayer", "blue-noise"];
type FieldMark = typeof FIELD_MARKS[number];
/**
 * Composable GPU surface finishes for every field & background preset:
 * - `'plain'` (default): transparent ground with crisp Asciify characters or marks over any light/dark page.
 * - `'ascii'`: full-color darkroom ground with vibrant multi-stop shader characters.
 * - `'hybrid'`: silky liquid multi-stop shader surface with crisp characters etched along bright peaks & wakes.
 * - `'grain'`: tactile 35mm / risograph isotropic Gaussian film grain over multi-stop liquid shaders.
 * - `'gradient'`: smooth liquid multi-stop shader gradient with highlight bloom & filmic tone mapping.
 * - `'bayer'`: full-color 64-level ordered 8×8 Bayer print dither across the multi-stop palette.
 * - `'halftone'`: full-color 45° lithographic halftone dot screen across the multi-stop palette.
 * - `'mercury'`: molten sculpted sterling chrome capsules with dual architectural studio softboxes & laser-etched glyphs.
 * - `'prism'`: cut architectural crystal lens tiles with Cauchy spectral refraction, diamond rim glints & frosted interior glyphs.
 * - `'foil'`: blind-embossed matte cotton cardstock hot-stamped with anisotropic 24K champagne gold plates & intaglio glyphs.
 * - `'silk'`: grid-free contour-flowing woven iridescent satin ribbons interwoven with micro-typography.
 */
declare const FIELD_SURFACES: readonly ["plain", "ascii", "hybrid", "grain", "gradient", "bayer", "halftone", "mercury", "prism", "foil", "silk"];
type FieldSurface = typeof FIELD_SURFACES[number];
/**
 * An area the field keeps quiet, so content above it stays readable. Coordinates are fractions of the field,
 * from the top left; `feather` is the soft edge, as a fraction of the field's shorter side.
 */
/**
 * A zone the field fades out around content. `pointer` (0 to 1, default 0) is how much of the pointer's response (the wake,
 * the lantern, the trail, pulses and taps) still shows inside it: the resting field stays quiet there, the hover does not.
 */
interface FieldClearZone {
    x: number;
    y: number;
    width: number;
    height: number;
    feather: number;
    shape: 'ellipse' | 'rect';
    pointer?: number;
}
/**
 * How the field answers the pointer.
 * - `fluid`: an incompressible fluid that bends the image and swirls the characters. Bold, liquid.
 * - `lantern`: a soft light that glides after the pointer and lifts the characters it passes. Subtle, no distortion.
 * - `trail`: the Asciify Trail. The same ink field as the studio's Trail; the wake folds each character's tone, then settles.
 * - `loupe`: a glass loupe glides after the pointer and magnifies what it covers, easing through a soft rim. Uses `lantern` for radius, gain and follow.
 * - `reveal`: under a soft spotlight the characters take the source's own colours. Uses `lantern` settings.
 * - `gravity`, `ripple`, `scatter`, `liquid-glass`, `gold-burnish`, `studio-light`, `silk-fold`: drawn by shaders that read
 *   the picture's relief and depth and the pointer's motion, so they look the same over a photo, a video or a scene.
 * - `none`: still under the pointer.
 */
type FieldHover = 'fluid' | 'lantern' | 'trail' | 'loupe' | 'reveal' | ShaderHover | 'none';
declare const FIELD_HOVERS: readonly {
    value: FieldHover;
    label: string;
    description: string;
}[];
/**
 * How a press answers. `surface`, `ring` and `depth` are the field's waves (see `GlyphFieldSettings.tap`); the rest are drawn
 * by shaders that read each press and the surface under it, on any source or scene.
 */
type FieldTap = 'surface' | 'ring' | 'depth' | ShaderTap | 'none';
declare const FIELD_TAPS: readonly {
    value: FieldTap;
    label: string;
    description: string;
}[];
interface FieldLanternOptions {
    /** Light radius as a fraction of the field height. */
    radius: number;
    /** How far the light lifts characters toward denser glyphs. */
    strength: number;
    /** Seconds the light's tail takes to fade. 0 is no tail. */
    trail: number;
    /** How quickly the light catches the pointer; higher follows more tightly. */
    follow: number;
}
declare const DEFAULT_FIELD_LANTERN: FieldLanternOptions;
/**
 * Finishing passes, all on the GPU and all off by default. `bloom` lights the ground around bright characters with their own
 * colour (0–2), spread over about `bloomRadius` cells; `scanlines` darkens two thin bands a text row (0–1); `grain` is film
 * grain that changes every frame (0–1); `chroma` splits red and blue toward the edges (0–1); `curvature` bows the picture as
 * a CRT tube does (0–1). From 4.40: `vignette` fades the field toward its edges (0–1); `glitch` slips bands of rows sideways
 * with a colour split, a few times a second (0–1); `dust` scatters specks and hairs of the ink that drift like film dust
 * (0–1); `tint` is a colour laid over the characters (a hex colour such as `#ff6a3d`, '' for none) at `tintAmount` (0–1), by `tintBlend`:
 * `color` keeps each character's lightness and takes the tint's hue, `multiply`, `screen` or `overlay`.
 */
type FieldTintBlend = 'color' | 'multiply' | 'screen' | 'overlay';
interface FieldPostOptions {
    bloom: number;
    bloomRadius: number;
    scanlines: number;
    grain: number;
    chroma: number;
    curvature: number;
    vignette: number;
    glitch: number;
    dust: number;
    tint: string;
    tintAmount: number;
    tintBlend: FieldTintBlend;
}
declare const DEFAULT_FIELD_POST: FieldPostOptions;
/** Matches the studio's Trail hover settings, so a look moves between renderers unchanged. */
interface FieldTrailOptions {
    /** 0–1. How far the wake folds tone. */
    strength: number;
    /** 0.1–1. Wake width. */
    radius: number;
}
declare const DEFAULT_FIELD_TRAIL: FieldTrailOptions;
interface FieldFluidOptions {
    /** Brush radius as a fraction of the field height. */
    radius: number;
    /** How strongly pointer speed pushes the fluid. */
    force: number;
    /** Velocity decay per second; higher settles faster. */
    dissipation: number;
    /** How far the fluid bends the sampled image, in field heights per unit of velocity. */
    refraction: number;
    /** How much a wake lifts characters toward denser glyphs and the highlight color. */
    glow: number;
    /** Longest side of the simulation grid in cells. */
    resolution: number;
    /** Vorticity: how strongly the wake curls into eddies. 0 is a straight smear. */
    curl: number;
}
interface GlyphFieldSettings {
    /** Ordered from empty to dense. Any graphemes, including words such as " .:-+ASCIIFY". */
    charset: string;
    /** Cell height in CSS pixels. */
    cellSize: number;
    /** Cell width divided by height. 1 is a square grid. */
    cellAspect: number;
    /**
     * `pixel` (default) snaps each cell to whole device pixels. `fill` fits a whole number of cells of at least `cellSize` to the
     * canvas and stretches them to fill it exactly, as asciify-engine's core renderer lays out a frame, so rows and columns keep their
     * place however fractional the cell; each glyph sits centred in its cell, texel for texel.
     */
    cellFit: 'pixel' | 'fill';
    font: string;
    fontWeight: number;
    /** Glyph height relative to the cell. */
    glyphScale: number;
    /** See `FIELD_MARKS`. Only `glyph` reads the atlas; the others keep the charset for which cells stay empty. */
    mark: FieldMark;
    /** Composable surface finish (`'plain'` transparent Asciify by default, or full-color `'ascii' | 'hybrid' | 'grain' | 'gradient' | 'bayer' | 'halftone'`). */
    surface: FieldSurface;
    /** Largest dot as a fraction of the cell, for `mark: 'dot'`. */
    dotScale: number;
    /**
     * Screen angle in degrees for the line and print marks (`engraving`, `crosshatch`, `woodblock`, `risograph`), turning clockwise
     * as CSS `rotate` does: 0 runs the cuts horizontally, 90 vertically, -45 rising to the right. Default -35, the Studio's.
     */
    markAngle: number;
    /** For `mark: 'inlay'`: the share of lit tiles, 0 to 0.3, that carry a coloured letter, a tinted tile or a white glint, picked afresh a few times a second. Default 0. */
    accents: number;
    /** For `mark: 'inlay'`: how many places, 0 to 4, a dense cell's character may step through the upper charset a few times a second, so tiles flicker through letters rather than band by tone. Default 0. */
    shuffle: number;
    /**
     * `area` (default) averages the source over each cell, so a shape's edge ramps through the charset. `point` reads the source at
     * the cell's centre, so drawn shapes land as whole cells with crisp edges, as tiled art does. `shape` reads each cell in 3 by 5
     * parts and picks, among the characters near its tone, the one whose ink lies where the picture's light does, so strokes and
     * edges follow the picture: best for type, line art and logos. It applies to glyphs read along the ramp, in cells at least 8
     * device pixels tall; elsewhere it samples as `area` does.
     */
    sample: 'area' | 'point' | 'shape';
    /** For `engraving` and `crosshatch`: the distance between lines in cell heights. Default 0.5 (two lines a cell). */
    linePitch: number;
    /** For `engraving` and `crosshatch`: multiplies how thick a line grows with the tone. Default 1. */
    lineWeight: number;
    /** For `engraving` and `crosshatch`: the share of lit cells, 0 to 0.05, that catch a small bright square, twinkling. Default 0. */
    sparkle: number;
    /**
     * With `glyphOrder: 'text'`: `flow` (default) reads the charset as one stream along the rows; `row` sets one word of it a row,
     * repeated with a space between, rows taking the words in turn (up to eight words), as a wall of repeated words.
     */
    textRepeat: 'flow' | 'row';
    /**
     * `tone` (default) picks each cell's glyph by its tone, from empty to dense. `text` reads the charset after its blank in order
     * along each row (each row a few letters on), so a word or phrase stays legible as text-as-art: every letter is there and the tone
     * sets its opacity (with the glyph mark), so the words fade out softly toward the quiet edges. `scatter` gives every cell its own fixed character
     * picked at random from the charset and lets the tone set its opacity instead, so a field of letters (say `a-zA-Z0-9`) glows and
     * fades like a lit terminal rather than changing glyph with the tone. Glyph mark only.
     */
    glyphOrder: 'tone' | 'text' | 'scatter';
    color: FieldColor;
    ink: string;
    /** Color the wake lifts characters toward. 'auto' brightens each character's own color, so the wake never turns white. */
    highlight: string;
    /** Any CSS hex color, or "transparent". */
    background: string;
    brightness: number;
    contrast: number;
    gamma: number;
    invert: boolean;
    /** Stretch the source's tonal range so the whole charset is used. */
    levels: 'auto' | 'none';
    /**
     * Shades between two characters, drawn by mixing them across neighbouring cells in a fixed 4x4 pattern, as print
     * halftones do. 'auto' turns it on for photo and video sources drawn in nine or fewer characters, whose steps are coarse;
     * drawn interface shapes stay crisp, and ramps of ten and more are left as they are. 'coarse' does the same for any
     * source, for a canvas that paints photos. The pattern is locked to the grid, so it never shimmers.
     */
    blend: 'auto' | 'coarse' | 'on' | 'off';
    /** Glyph color saturation in source color mode. */
    saturation: number;
    /**
     * A gradient map in ink colour mode: two to six `#rrggbb` stops the tone runs through, faintest light first, in place of the
     * one `ink`. The `tick` mark draws its wash in the ramp and its ticks a step up it. Empty (default) draws in `ink`.
     */
    ramp: string[];
    /** How far darker tones dim the ink, so same-density glyphs such as words still carry the image. 0 is one flat ink. */
    shade: number;
    /** Opacity of a soft, blurred copy of the source behind the characters. 0 draws characters only. */
    backdrop: number;
    fit: FieldFit;
    /** Crop focus for cover, 0–1 on each axis. */
    focus: {
        x: number;
        y: number;
    };
    vignette: number;
    /** Slow ambient sampling drift that keeps a still image alive. 0 is still. */
    drift: number;
    scene: FieldScene;
    /** Size of generated scenes' features; higher is finer. */
    scale: number;
    clear: FieldClearZone | false;
    /** Speed of generated scenes and drift. */
    speed: number;
    /** Which pointer response runs. */
    hover: FieldHover;
    /** Settings for the fluid hover. `false` turns it off. */
    fluid: FieldFluidOptions | false;
    /** Settings for the lantern hover. */
    lantern: FieldLanternOptions;
    /** Settings for the trail hover. */
    trail: FieldTrailOptions;
    /** Finishing passes: bloom, scanlines, grain, chromatic split and CRT curvature. All off by default. */
    post: FieldPostOptions;
    /**
     * Where the pointer response acts: `all` (default) everywhere, `subject` only on the source's subject, `outside` only on
     * the ground around it. The subject is the source's alpha, or for an opaque source on a plain, even ground, its distance
     * from that ground; feathered at the edge. A busy photo and generated scenes have no subject, so every scope acts as `all`.
     */
    scope: HoverScope;
    /**
     * How a press on a photo or video source answers, and what `pulse()` sends. `surface` (default) is a wave that travels over
     * the picture: fast over water, sky and smooth areas, slow on detail, held back by strong edges and the subject's outline so
     * it wraps round the subject. `depth` sends a 3D geodesic depth-plane shockwave computed from our on-device neural depth,
     * surface normals, and subject mask (wrapping over the clicked 3D subject before crossing depth cliffs). `ring` sends the
     * plain ring; `none` leaves presses alone (`pulse()` then sends the ring). Fields without a source keep the ring. The shader
     * taps (`liquid-glass`, `gold-bloom`, `ink-drop`, `silk-sweep`, `glyph-decode`) answer on any source or scene; see `FIELD_TAPS`.
     */
    tap: FieldTap;
    /**
     * Enable on-device 3D depth, surface-normal, and subject-mask guidance (`SpatialUNetV2`) for hovers, clicks, and custom
     * `defineFieldEffect` shaders (`depth`, `subject`, `normal`, `depthAt(uv)` in GLSL). Automatically enabled when `tap: 'depth'`
     * or any attached effect sets `depth: true`. Default `false`.
     */
    depth: boolean;
    maxPixelRatio: number;
    /** Stop ambient motion and soften the wake when the visitor prefers reduced motion. */
    respectReducedMotion: boolean;
}
declare const DEFAULT_FIELD_FLUID: FieldFluidOptions;
declare const DEFAULT_FIELD_SETTINGS: GlyphFieldSettings;
type GlyphFieldInput = Partial<Omit<GlyphFieldSettings, 'fluid' | 'focus' | 'lantern' | 'trail' | 'clear' | 'post'>> & {
    post?: Partial<FieldPostOptions>;
    clear?: Partial<FieldClearZone> | false;
    trail?: Partial<FieldTrailOptions>;
    fluid?: Partial<FieldFluidOptions> | boolean;
    lantern?: Partial<FieldLanternOptions>;
    focus?: Partial<GlyphFieldSettings['focus']>;
};
/** Splits a charset into graphemes so emoji, block elements and accented letters each take one cell. */
/**
 * A 24-step charset for photos, video and 3D scenes in a field: printable ASCII ordered by the ink each character measures in a
 * monospace font, evenly spaced from empty to dense. With `glyphScale: 1` it keeps the most of a picture, close up and at a
 * distance (see docs/benchmarks). The default charset stays the calmer one for interface fields.
 */
declare const FIELD_PHOTO_CHARSET = " _.,:;*!/<[j7Jy23A#0DRNB";
/** A charset split into its characters (grapheme clusters, up to 256, without line breaks or tabs). A new array each call. */
declare function fieldGlyphs(charset: string): string[];
declare function isWideCharset(charset: string): boolean;
/** Mount options may carry an element-based clear zone; normalizing ignores it, since only a mounted field can measure it. */
type ClearElementLike = {
    element: unknown;
} | {
    nodeType: number;
} | {
    rects: unknown;
};
declare function normalizeFieldSettings(input?: Omit<GlyphFieldInput, 'clear'> & {
    clear?: GlyphFieldInput['clear'] | ClearElementLike;
}, base?: GlyphFieldSettings): GlyphFieldSettings;
/** Maps field UV (0–1, top left) to source UV as `source = uv * scale + offset`. */
declare function fieldSourceRect(fieldWidth: number, fieldHeight: number, sourceWidth: number, sourceHeight: number, fit: FieldFit, focus?: {
    x: number;
    y: number;
}): {
    scale: [number, number];
    offset: [number, number];
};
/** Device-pixel cell and atlas layout. Cells are whole pixels so glyphs are sampled texel for texel. */
declare function fieldCellLayout(cellSize: number, cellAspect: number, pixelRatio: number, glyphCount: number): {
    width: number;
    height: number;
    columns: number;
    rows: number;
    atlasWidth: number;
    atlasHeight: number;
};
/** 2nd and 98th luminance percentiles of RGBA pixels, used to stretch a source across the charset. */
declare function fieldLevels(pixels: Uint8ClampedArray | Uint8Array): [number, number];
/** The hover that actually runs: fluid needs its settings, and anything is off without a pointer response. */
declare const activeFieldHover: (settings: GlyphFieldSettings) => FieldHover;
/** The clear zone around an element, in field fractions; `padding` is CSS pixels added on every side. */
declare function fieldClearFromRects(field: {
    left: number;
    top: number;
    width: number;
    height: number;
}, element: {
    left: number;
    top: number;
    width: number;
    height: number;
}, padding?: number, feather?: number, shape?: FieldClearZone['shape']): FieldClearZone | false;
interface FieldRect {
    left: number;
    top: number;
    width: number;
    height: number;
}

type FieldSource = string | HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap;
interface GlyphFieldOptions extends Omit<GlyphFieldInput, 'clear'> {
    /**
     * Keep the field quiet around content: an element (followed through layout changes), an element with
     * `padding` (CSS px), `feather` (fraction of the shorter side) and `shape`, a zone in field fractions, or `false`.
     */
    clear?: GlyphFieldInput['clear'] | HTMLElement | FieldClearElement | FieldClearRects;
    /** Image or video URL, or a decoded element. Without one, `scene` draws generated motion. */
    source?: FieldSource | null;
    /** Where pointer movement is read. Defaults to the window, so overlaid text never blocks the wake. */
    interactionTarget?: HTMLElement | Window | null;
    /** Accessible name for the canvas. */
    label?: string;
    onError?: (error: Error) => void;
    /**
     * Custom effects from `defineFieldEffect`, run in order on every cell after the field's own hovers (up to four, counting a
     * shader `hover` or `tap` such as `'gold-burnish'` or `'ink-drop'`, which run as effects ahead of these). An effect
     * that fails to compile is reported through `onError` and the field draws without effects.
     */
    effects?: readonly FieldEffect[];
    /**
     * The source changes every frame: a canvas a 3D scene or an app draws into. The field uploads it each frame it draws, at the
     * display's refresh rate, and measures its levels a few times a second rather than every frame. Call `redraw()` right after
     * the source renders to show that exact frame (a WebGL canvas without `preserveDrawingBuffer` is only readable then).
     */
    live?: boolean;
    /**
     * The WebGL context the field draws with. `'shared'`: the page's one context, which every field on the page shares (each
     * frame is copied to this canvas). `'own'`: a context of this canvas's own, drawn to directly. `'auto'` (default): its own
     * for a field of about 720p or more in device pixels when the page has fewer than two such fields, so a hero or full-page
     * background draws with no copy; the shared one for everything else, so a page of many fields holds one context.
     */
    context?: 'auto' | 'shared' | 'own';
    /**
     * Draw in a worker: the canvas hands its drawing to the worker, which uploads the source's frames, matches the characters,
     * runs the hover and draws, so the page's main thread only passes frames, the pointer and layout along (see
     * field-offscreen.ts). For a hero or a playing video. `redraw()` then draws in the worker's next frame rather than in the
     * caller's task. Custom effects, a clear zone that follows an element or reads rects from a function, and an interaction
     * target other than the window keep the field on the page, as does a browser without OffscreenCanvas WebGL2.
     */
    worker?: boolean;
}
interface FieldClearElement {
    element: HTMLElement;
    padding?: number;
    feather?: number;
    shape?: 'ellipse' | 'rect';
    pointer?: number;
}
/**
 * A text-shaped clear map: the field quiets right behind these rects (viewport CSS px, such as text line boxes from
 * `Range.getClientRects()`) and keeps flowing round and between them. A function is read once per drawn frame (and the field
 * wakes on scroll), so return the same array while nothing moved; a new array with the same numbers costs a compare.
 */
interface FieldClearRects {
    rects: readonly FieldRect[] | (() => readonly FieldRect[]);
    /** CSS px kept fully quiet round each rect. Default 8. */
    padding?: number;
    /** CSS px the quiet falls off over. Default 28. */
    softness?: number;
    /** How much of the field goes, 0–1, right behind the rects. Default 0.85. */
    strength?: number;
    /** How far the field bends away from the rects at their edges, 0–1. Default 0.5. */
    bend?: number;
}
interface GlyphField {
    readonly canvas: HTMLCanvasElement;
    /** Resolves once the first frame with the current source has been drawn. */
    readonly ready: Promise<void>;
    /** Merges settings; only the parts that changed are rebuilt. */
    update(options: GlyphFieldOptions): void;
    setSource(source: FieldSource | null): Promise<void>;
    /** Moves the wake programmatically, in CSS pixels relative to the canvas. `null` lifts the pointer. */
    pointer(x: number | null, y?: number): void;
    /**
     * Draws the current frame now, so the canvas can be read with drawImage in the same task. Before `ready`, while the shaders
     * are still compiling in parallel, it leaves the first frame to the field's own loop rather than block on the compiler.
     */
    redraw(): void;
    /**
     * Sends a ring through the field, for interface events such as a save or a message.
     * `x` and `y` are CSS pixels relative to the canvas, or pass an element to start from its centre. Ignored under reduced motion.
     */
    pulse(options?: {
        x?: number;
        y?: number;
        element?: Element;
        strength?: number;
    }): void;
    play(): void;
    pause(): void;
    resize(): void;
    destroy(): void;
    readonly settings: GlyphFieldSettings;
}
/** 'gpu', 'software' (WebGL2 emulated on the CPU, such as SwiftShader or llvmpipe) or 'none'. Probed once per page. */
declare function glyphFieldTier(): 'gpu' | 'software' | 'none';
/**
 * Builds the glyph atlas a field with these options would build on `canvas` (laid out, in this document), in the page's shared
 * context, and keeps it as a spare, so mounting the field later takes it as it is. Returns false where nothing was built
 * (no shared context, a canvas without a size, an atlas the page already has).
 */
declare function prewarmGlyphAtlas(canvas: HTMLCanvasElement, options?: GlyphFieldOptions): boolean;
/**
 * True when WebGL2 runs on a GPU. Software WebGL draws every pixel on the CPU and would starve the rest of the page,
 * so it reports false unless `allowSoftware` is set. Mounting can still fail on a blocked GPU, so handle errors.
 */
declare function isGlyphFieldSupported(options?: {
    allowSoftware?: boolean;
}): boolean;

export { type FieldTap as A, type FieldTrailOptions as B, type GlyphFieldInput as C, DEFAULT_FIELD_FLUID as D, type GlyphFieldSettings as E, type FieldEffect as F, type GlyphFieldOptions as G, MAX_FIELD_EFFECTS as H, MAX_FX_TAPS as I, activeFieldHover as J, defineFieldEffect as K, fieldCellLayout as L, MAX_EFFECT_PARAMS as M, fieldClearFromRects as N, fieldGlyphs as O, fieldLevels as P, fieldSourceRect as Q, glyphFieldTier as R, isGlyphFieldSupported as S, isWideCharset as T, normalizeFieldSettings as U, prewarmGlyphAtlas as V, type ShaderHover as W, type ShaderTap as X, type GlyphField as a, DEFAULT_FIELD_LANTERN as b, DEFAULT_FIELD_POST as c, DEFAULT_FIELD_SETTINGS as d, DEFAULT_FIELD_TRAIL as e, FIELD_HOVERS as f, FIELD_MARKS as g, FIELD_PHOTO_CHARSET as h, FIELD_SCENES as i, FIELD_SURFACES as j, FIELD_TAPS as k, type FieldClearElement as l, type FieldClearRects as m, type FieldClearZone as n, type FieldColor as o, type FieldEffectParams as p, type FieldEffectSpec as q, type FieldFit as r, type FieldFluidOptions as s, type FieldHover as t, type FieldLanternOptions as u, type FieldMark as v, type FieldPostOptions as w, type FieldScene as x, type FieldSource as y, type FieldSurface as z };
