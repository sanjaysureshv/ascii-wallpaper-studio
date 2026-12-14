/** Raw pixels, row by row: RGBA (an ImageData, a canvas readback, sharp's `.ensureAlpha().raw()`), RGB or grey. */
interface AsciiPixels {
    data: ArrayLike<number>;
    width: number;
    height: number;
    /** Values per pixel: 4 (RGBA, default), 3 (RGB) or 1 (grey). */
    channels?: 1 | 3 | 4;
}
interface AsciiGridOptions {
    /** Characters across. Default 80. */
    columns?: number;
    /** Characters down. Default: from the picture's aspect and `cellAspect`. */
    rows?: number;
    /** Height over width of one character cell where the text is shown. Default 1.93, a typical monospace font at line-height 1. */
    cellAspect?: number;
    /**
     * 'shape' (default) picks, for each cell, the character whose strokes best match the picture inside it, so edges read as
     * `/`, `|`, `_` and curves as `(` or `)`. 'tone' picks by brightness alone along `charset`, the classic ramp.
     */
    mode?: 'shape' | 'tone';
    /**
     * The characters to use. In 'shape' mode, any subset of printable ASCII (default: all of it). In 'tone' mode, a ramp from
     * empty to dense such as ' .:-=+*#%@'; printable ASCII characters are re-ordered by their measured ink, others kept in order.
     */
    charset?: string;
    /** What the text will sit on: 'dark' (light characters, the default) or 'light' (dark characters). */
    background?: 'dark' | 'light';
    /** Stretch the picture's levels to its 1st and 99th percentiles first. Default 'auto'. */
    levels?: 'auto' | 'none';
    /** Contrast around mid grey, 0–3. Default 1. */
    contrast?: number;
    /** Added to the tone, -1–1. Default 0. */
    brightness?: number;
    /** Tone curve; above 1 opens the shadows. Default 1. */
    gamma?: number;
    /**
     * Smoother gradients than the characters alone can give. 'diffuse' (default, or `true`) spreads each cell's leftover tone
     * to its neighbours (Floyd–Steinberg): the most faithful for stills. 'ordered' nudges tone by a fixed 4×4 pattern: a little
     * less faithful, but it does not churn from frame to frame, so use it for video and animation. `false` for none.
     */
    dither?: boolean | 'diffuse' | 'ordered';
    /**
     * The grid this one follows, such as the last frame of a video: a cell keeps its character while that is still nearly as
     * good a match, so still parts of the picture stay still. Ignored if its size differs.
     */
    previous?: AsciiGrid | null;
    /** In 'shape' mode, how hard each cell's own contrast is pushed before matching, 1–4. Higher reads edges more boldly. Default 1.6. */
    sharpness?: number;
    /** Keep each cell's average colour, for ANSI, SVG and HTML output. Default false. */
    color?: boolean;
    /**
     * The ink each character gives off in the font and size the text will be shown in, from `measureGlyphs()` in a browser.
     * Default: DejaVu Sans Mono (the face of Menlo and many terminals) measured once at 14px. Measuring the real font, as
     * aalib does, keeps tones true where it differs, such as another face, a small size or another platform's anti-aliasing.
     */
    glyphs?: AsciiGlyphs | null;
}
/**
 * What a font's printable ASCII characters (space to tilde, 95) look like, as `toAsciiGrid` matches them: where each puts its
 * strokes (a 3×5 grid of coverage a character, 0–255, row by row) and how much light it gives off at reading size (0–1 of a
 * fully lit cell, in linear light). Made by `measureGlyphs()`; plain data, so it can be saved as JSON and reused anywhere.
 */
interface AsciiGlyphs {
    /** 95 × 15 values, 0–255. */
    readonly coverage: ArrayLike<number>;
    /** 95 values, 0–1. */
    readonly ink: ArrayLike<number>;
    /** Height over width of the font's cell. */
    readonly cellAspect?: number;
    /** The CSS font it was measured in, for reference. */
    readonly font?: string;
}
interface AsciiGrid {
    readonly columns: number;
    readonly rows: number;
    /** One string per row, `columns` characters each. */
    readonly lines: readonly string[];
    /** With `color`, RGB per cell (row by row); otherwise null. */
    readonly colors: Uint8Array | null;
    /** A background colour per cell (RGB, row by row), for grids drawn in two colours a cell (`toBlockGrid`); else absent. */
    readonly backgrounds?: Uint8Array | null;
    /**
     * How much of each cell the picture covers, 0 to 255, when it had transparent parts (`toBlockGrid` in colour). Writers
     * leave a cell at 0 unpainted, and paint only the glyph of a cell below 255 (its background stays the page's or terminal's).
     */
    readonly alpha?: Uint8Array | null;
    readonly background: 'dark' | 'light';
    /** Height over width of a cell the grid was made for (`cellAspect`), so writers keep the picture's proportions. */
    readonly cellAspect?: number;
}
/** Printable ASCII without letters and digits: punctuation and symbols only, for a cleaner, more graphic look in 'shape' mode. */
declare const ASCII_SYMBOLS = " .,:;'`\"^-_~=+*<>!?|/\\()[]{}#%@&$";
/** The measured ink of a printable ASCII character, 0–1 of its cell, or undefined for any other character. */
declare function glyphInk(char: string, glyphs?: AsciiGlyphs | null): number | undefined;
/**
 * Converts pixels to a grid of characters. Pure, synchronous and deterministic; a 1920×1080 picture at 160 columns takes about
 * 25 ms on one core.
 * @experimental The characters chosen for a given input may improve in a minor release; see STABILITY.md.
 */
declare function toAsciiGrid(pixels: AsciiPixels, options?: AsciiGridOptions): AsciiGrid;

export { type AsciiPixels as A, type AsciiGrid as a, type AsciiGlyphs as b, type AsciiGridOptions as c, ASCII_SYMBOLS as d, glyphInk as g, toAsciiGrid as t };
