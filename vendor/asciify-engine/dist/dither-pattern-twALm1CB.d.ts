type DitherPatternKind = 'bayer4' | 'bayer8' | 'blue-noise' | 'halftone' | 'lines' | 'dots';
interface DitherPatternOptions {
    /** Dither pattern geometry. Default `'bayer8'`. */
    kind?: DitherPatternKind;
    /** Ink colour for lit cells (CSS hex, rgb, hsl, or `'currentColor'`). Default `'#111110'`. */
    ink?: string;
    /** Optional paper/ground fill colour, or `'transparent'` for overlays. Default `'transparent'`. */
    paper?: string;
    /** Fill density from `0` (empty) to `1` (solid ink). Default `0.35`. */
    density?: number;
    /** Size of one dither pixel in CSS px (`1` to `16`). Default `2`. */
    scale?: number;
    /** Ink opacity (`0` to `1`). Default `1`. */
    opacity?: number;
    /** Dot radius factor for `'halftone'` and `'dots'` (`0.2` to `1.1`). Default `0.85`. */
    dotScale?: number;
}
interface DitherPatternStyle {
    backgroundImage: string;
    backgroundSize: string;
    backgroundRepeat: 'repeat';
    imageRendering: 'pixelated';
    backgroundColor?: string;
}
/**
 * Generates a pure, zero-WebGL tileable SVG dither pattern for CSS backgrounds, badges,
 * cards, dividers, and SSR HTML. Consumes zero GPU contexts and zero runtime animation frames.
 */
declare function ditherPatternSvg(options?: DitherPatternOptions): string;
/** Returns a CSS `url("data:image/svg+xml,...")` value for zero-WebGL dither fills. */
declare function ditherPatternDataUri(options?: DitherPatternOptions): string;
/**
 * Returns a ready-to-spread React / CSS style object (`backgroundImage`, `backgroundSize`,
 * `backgroundRepeat`, `imageRendering`, and optional `backgroundColor`) with zero WebGL contexts.
 */
declare function ditherPatternCss(options?: DitherPatternOptions): DitherPatternStyle;

export { type DitherPatternKind as D, type DitherPatternOptions as a, type DitherPatternStyle as b, ditherPatternDataUri as c, ditherPatternCss as d, ditherPatternSvg as e };
