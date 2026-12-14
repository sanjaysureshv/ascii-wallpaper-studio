import { b as AsciiGlyphs, c as AsciiGridOptions, a as AsciiGrid, A as AsciiPixels } from './grid-BdX-9CFY.cjs';
export { d as ASCII_SYMBOLS, g as glyphInk, t as toAsciiGrid } from './grid-BdX-9CFY.cjs';
export { B as BlockGridOptions, a as BlockMode, t as toBlockGrid } from './blocks-B0F5G8fC.cjs';
export { D as DecodedProceduralField, a as DemoProceduralPreset, E as EncodeProceduralOptions, P as ProceduralFieldPayload, R as RawRgbaFrame, c as createDemoProceduralField, d as decodeProceduralFrame, e as encodeProceduralField, b as evaluateProceduralWeights, u as unpackProceduralField } from './procedural-codec-B7lclfK-.cjs';

interface MeasureGlyphsOptions {
    /** The size the text is shown at, in CSS px. Default 14. */
    size?: number;
    /** Font weight. Default 400. */
    weight?: number | string;
    /** Line height as a multiple of the size; default the font's own (ascent plus descent), as a `<pre>` at `line-height: normal` comes close to. */
    lineHeight?: number;
    /** What the text sits on: 'dark' (light characters, the default) or 'light' (dark characters). Match `toAsciiGrid`'s `background`. */
    background?: 'dark' | 'light';
    /** Device pixels per CSS px the text is drawn at. Default the screen's (`devicePixelRatio`), at most 3. */
    pixelRatio?: number;
}
/**
 * Measures a font as `toAsciiGrid` matches characters: where each printable ASCII character puts its strokes, and how much
 * light it gives off at the size, weight, background and pixel density the text will be shown at, anti-aliasing included, so
 * tones come out true in that font on that screen. Pass the result as `glyphs` to `toAsciiGrid`, `imageToAsciiGrid` or the
 * GPU converter. Needs a 2D canvas (a browser or a worker) and resolves once the font has loaded. A font the browser does not
 * have measures as its fallback, which is what the reader would see.
 *
 * ```ts
 * const glyphs = await measureGlyphs('"JetBrains Mono", monospace', { size: 12 });
 * const grid = imageToAsciiGrid(img, { columns: 120, glyphs });
 * ```
 */
declare function measureGlyphs(family: string, options?: MeasureGlyphsOptions): Promise<AsciiGlyphs>;

type GlyphFontPresetName = 'asciify-optical' | 'dejavu' | 'jetbrains-mono' | 'geist-mono' | 'fira-code' | 'liberation-mono';
/** Available zero-dependency monospace font presets calibrated for Node, CLI, edge workers, and browsers. */
declare const GLYPH_FONT_PRESETS: readonly GlyphFontPresetName[];
/**
 * Returns a pre-measured `AsciiGlyphs` table for a real monospace font (`'dejavu'`, `'jetbrains-mono'`,
 * `'geist-mono'`, `'fira-code'`, or `'liberation-mono'`) with zero DOM or canvas dependency.
 * Pass the returned table directly as `toAsciiGrid(pixels, { glyphs: getGlyphPreset('jetbrains-mono') })`.
 */
declare function getGlyphPreset(name: GlyphFontPresetName): AsciiGlyphs;

/** Anything the browser can draw: a video frame, an image, a canvas (a WebGL or three.js one included), an ImageBitmap. */
type AsciiImageSource = CanvasImageSource;
/**
 * `toAsciiGrid` for a picture the browser can draw, in a page or a worker. The frame is first drawn down on the GPU to
 * `detail` pixels per part of a cell (each cell is read in 3 by 5 parts), so only those pixels come back to the CPU, not the
 * whole frame: a 1080p or 4K video frame costs about what its grid does. In `mode: 'tone'` it reads one pixel a cell, the
 * fastest path; in shape mode `detail` 2 (default) matches `toAsciiGrid` on the full frame within the benchmark's noise, and 1
 * is faster still. Not for Node: there is no canvas to draw on, so pass pixels to
 * `toAsciiGrid` instead.
 */
declare function imageToAsciiGrid(source: AsciiImageSource, options?: AsciiGridOptions & {
    detail?: 1 | 2;
}): AsciiGrid;

/** Converts frames to character grids on the GPU. One per page is plenty; reuse it for every frame of a video. */
interface AsciiGpu {
    /**
     * The frame as a grid of characters, matched on the GPU: the same options and, within rounding, the same characters as
     * `toAsciiGrid`. Resolves once the GPU is done, normally the next frame; the main thread only uploads the frame and walks
     * the cells once.
     */
    convert(source: AsciiImageSource, options?: AsciiGridOptions): Promise<AsciiGrid>;
    /** The last frame's cost: time on the main thread (upload, readback copies, the walk over the cells) and in all. */
    readonly stats: {
        mainThreadMs: number;
        totalMs: number;
    };
    destroy(): void;
}

/** How a GPU converter runs. */
interface AsciiGpuOptions {
    /**
     * Convert in a worker (default true where the browser can: Worker, OffscreenCanvas with WebGL2, VideoFrame or
     * createImageBitmap). The page only hands each frame over; uploading it and reading the result back happen off the main
     * thread. `false` keeps everything on this thread.
     */
    worker?: boolean;
}
/**
 * A converter that turns frames into character grids on the GPU: the same options and, within rounding, the same characters
 * as `toAsciiGrid`. By default it works in a worker, so the page's main thread only hands each frame over. Returns null
 * where WebGL2 is missing (use `imageToAsciiGrid` there) and outside a browser.
 */
declare function createAsciiGpu(options?: AsciiGpuOptions): AsciiGpu | null;
/**
 * `imageToAsciiGrid` on the GPU, for live video and large grids in a page or worker: the page's shared converter, made on
 * first use (in a worker where it can). Falls back to `imageToAsciiGrid` on the CPU where WebGL2 is missing.
 */
declare function imageToAsciiGridGPU(source: AsciiImageSource, options?: AsciiGridOptions): Promise<AsciiGrid>;

/**
 * Perceptual 3×5 shape-matched Japanese Kanji & Katakana rendering (zero runtime dependencies).
 *
 * Unlike brightness-only character ramps that scatter arbitrary CJK characters by average darkness,
 * `toUnicodeShapeGrid()` matches each image cell's 15-dimensional 3×5 sub-cell stroke distribution
 * + tone against real measured Hiragino Sans stroke geometry (`一 丨 丿 八 人 十 口 山 川 日 月 木 森 霧…`)
 * so horizons pick horizontal strokes, cheekbones pick diagonals, and architecture picks frames.
 */

type UnicodeShapePresetName = 'kanji' | 'katakana';
interface UnicodeShapePreset {
    readonly name: UnicodeShapePresetName;
    readonly chars: readonly string[];
    /** `chars.length * 15` normalized 3×5 sub-cell stroke coverage values (`0..255`). */
    readonly coverage: Uint8Array;
    /** `chars.length` measured linear ink density values (`0..1`). */
    readonly ink: Float32Array;
    /** Recommended cell aspect ratio (`height / width`: `1.05` for square Kanji, `1.85` for half-width Katakana). */
    readonly cellAspect: number;
    readonly font: string;
}
interface UnicodeShapeGridOptions {
    /** Which measured Unicode shape alphabet to use: `'kanji'` (41 ideographs) or `'katakana'` (48 half-width kana). Default `'kanji'`. */
    preset?: UnicodeShapePresetName;
    /** Characters across. Default `60` for kanji, `80` for katakana. */
    columns?: number;
    /** Rows down; default derived from image aspect and `cellAspect`. */
    rows?: number;
    /** Cell height/width ratio override. */
    cellAspect?: number;
    /** Ground tone: `'dark'` (light glyphs on dark, default) or `'light'` (dark ink on light). */
    background?: 'dark' | 'light';
    /** Stretch levels to 1st–99th percentile (`'auto'`, default) or `'none'`. */
    levels?: 'auto' | 'none';
    /** Contrast multiplier around midtone. Default `1.1`. */
    contrast?: number;
    /** Per-cell shape contrast push (`1..3.5`). Higher emphasizes strokes/edges. Default `1.8`. */
    sharpness?: number;
    /** Serpentine tone error diffusion (`true`, default) or `false`. */
    dither?: boolean;
    /** Preserve per-cell average RGB color. Default `false`. */
    color?: boolean;
}
declare const UNICODE_SHAPE_PRESETS: readonly UnicodeShapePresetName[];
/** Returns the measured 3×5 stroke-shape preset for `'kanji'` or `'katakana'` with zero DOM dependency. */
declare function getUnicodeShapePreset(name: UnicodeShapePresetName): UnicodeShapePreset;
/**
 * Converts any RGBA/RGB/grey pixel buffer into a 3×5 shape-matched Japanese Kanji or Katakana `AsciiGrid`.
 * Pure, synchronous, zero dependencies (runs in Node, CLI, edge workers, and browsers).
 */
declare function toUnicodeShapeGrid(pixels: AsciiPixels, options?: UnicodeShapeGridOptions): AsciiGrid;

/** The grid as plain text, rows joined by newlines. */
declare function gridToText(grid: AsciiGrid): string;
interface AnsiOptions {
    /** 'truecolor' (24-bit, default when the grid has colours), '256', or false for none. */
    color?: 'truecolor' | '256' | false;
}
/**
 * The grid for a terminal: each run of one colour opened once, the colour reset at the end of every row. A grid with
 * `backgrounds` (`toBlockGrid` with `color`) sets each cell's background too.
 */
declare function gridToAnsi(grid: AsciiGrid, options?: AnsiOptions): string;
interface MarkupOptions {
    /** CSS font family. Default a monospace stack. */
    fontFamily?: string;
    /** Font size in px. Default 12. */
    fontSize?: number;
    /** Line height as a multiple of the font size. Default 1 (characters touch, as the grid was measured). */
    lineHeight?: number;
    /** Ink when the grid has no colours, or with `color: false`. Default: light on a dark grid, dark on a light one. */
    ink?: string;
    /** A background fill; omit for transparent. */
    background?: string;
    /** Use the grid's per-cell colours (and backgrounds) when it has them. Default true. */
    color?: boolean;
    /**
     * SVG: ink and background where the reader prefers a dark scheme (`prefers-color-scheme`), so one file suits a README in
     * either theme. Used with uncoloured grids (or `color: false`).
     */
    dark?: {
        ink?: string;
        background?: string;
    };
    /**
     * SVG: block elements (█ ▀ ▄ ▌ ▐, quadrants, sextants, eighths) and shades (░ ▒ ▓) drawn as exact shapes rather than as
     * text, so they tile without seams or gaps in any font. Default `'shapes'`; `'text'` keeps them as characters.
     */
    blocks?: 'shapes' | 'text';
    /** SVG: an accessible name (`<title>`). Without one the SVG is marked `aria-hidden`. */
    title?: string;
}
/**
 * The grid as a standalone SVG, sized in px: text rows laid out by the font's own advance with `textLength`, so the art
 * keeps its shape in any monospace font, and block elements drawn as exact shapes (see `blocks`).
 */
declare function gridToSvg(grid: AsciiGrid, options?: MarkupOptions): string;
interface AnimatedSvgOptions extends MarkupOptions {
    /** Frames a second, when `delays` does not say. Default 12. */
    fps?: number;
    /** How long each frame shows, in ms (a GIF's own timing); default 1000 / fps for every frame. */
    delays?: readonly number[];
    /** Play forever (default), or once and hold the last frame. */
    loop?: boolean;
}
/**
 * Grids as one animated SVG: each frame shown in turn by CSS alone, no script, so it plays where SVGs are shown as images
 * (a README, a docs page, an email client that shows SVG). Under `prefers-reduced-motion` it holds the first frame.
 */
declare function gridsToAnimatedSvg(grids: readonly AsciiGrid[], options?: AnimatedSvgOptions): string;
/** The grid as a `<pre>`, coloured with spans when the grid has colours. Mark it `aria-hidden` or give it a label where it is used. */
declare function gridToHtml(grid: AsciiGrid, options?: MarkupOptions): string;

export { type AnimatedSvgOptions, type AnsiOptions, AsciiGlyphs, type AsciiGpu, type AsciiGpuOptions, AsciiGrid, AsciiGridOptions, type AsciiImageSource, AsciiPixels, GLYPH_FONT_PRESETS, type GlyphFontPresetName, type MarkupOptions, type MeasureGlyphsOptions, UNICODE_SHAPE_PRESETS, type UnicodeShapeGridOptions, type UnicodeShapePreset, type UnicodeShapePresetName, createAsciiGpu, getGlyphPreset, getUnicodeShapePreset, gridToAnsi, gridToHtml, gridToSvg, gridToText, gridsToAnimatedSvg, imageToAsciiGrid, imageToAsciiGridGPU, measureGlyphs, toUnicodeShapeGrid };
