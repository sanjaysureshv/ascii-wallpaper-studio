import { A as AsciiPixels, a as AsciiGrid } from './grid-BdX-9CFY.cjs';

/**
 * Sub-cell modes: each character cell holds several pixels as dots or blocks, for the most detail a terminal, a README or a
 * text field can show. `braille` 2 by 4 dots a cell, `half` (▀ ▄ █) 1 by 2, `quad` (▖ ▞ ▙ …) 2 by 2, `sextant` (🬀 … 2 by 3,
 * Unicode's Symbols for Legacy Computing, in recent terminal fonts). With `color`, each cell is split into its lighter and
 * darker pixels, which become its foreground and background colours (`colors` and `backgrounds`), as terminal image viewers
 * draw; without, pixels are lit or not by tone, dithered.
 */
type BlockMode = 'braille' | 'half' | 'quad' | 'sextant';
interface BlockGridOptions {
    /** Characters across. Default 80. */
    columns?: number;
    /** Rows; default from the picture's aspect and `cellAspect`. */
    rows?: number;
    /** Height over width of a character where it is shown. Default 2 (a terminal's cells). */
    cellAspect?: number;
    /** Default `'braille'`. */
    mode?: BlockMode;
    /** Two colours a cell from the picture (half, quad and sextant), or the dots' colour (braille). Default false. */
    color?: boolean;
    /** The ground the art sits on: lit pixels are the picture's light on `'dark'`, its dark on `'light'`. Default `'dark'`. */
    background?: 'dark' | 'light';
    /** Without colour: `'diffuse'` (default; `true` too), `'ordered'` or false (a plain threshold). */
    dither?: boolean | 'diffuse' | 'ordered';
    /** `'auto'` stretches the 1st to 99th percentile of tone to full range (default); `'none'` keeps it. */
    levels?: 'auto' | 'none';
    /** Tone threshold, 0–1, for lit pixels without colour. Default 0.5. */
    threshold?: number;
}
/** Pixels to a grid of sub-cell characters (see `BlockMode`). Pure and synchronous, like `toAsciiGrid`. */
declare function toBlockGrid(pixels: AsciiPixels, options?: BlockGridOptions): AsciiGrid;

export { type BlockGridOptions as B, type BlockMode as a, toBlockGrid as t };
