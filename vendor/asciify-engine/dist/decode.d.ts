type ImageFormat = 'png' | 'jpeg' | 'gif' | 'bmp' | 'pnm' | 'qoi';
/** One frame: the whole canvas, RGBA, 8 bits a channel, straight (not premultiplied) alpha, composited as the format says. */
interface DecodedFrame {
    /** width × height × 4 bytes, row by row. */
    data: Uint8Array;
    /** The frame's size, the image's: so a frame is pixels in itself, `toAsciiGrid(image.frames[0])`. 4.37. */
    width: number;
    height: number;
    /** How long the frame shows, in milliseconds. 0 for a still. */
    delay: number;
}
interface DecodedImage {
    format: ImageFormat;
    width: number;
    height: number;
    /** Stills have one frame with delay 0. */
    frames: DecodedFrame[];
    /** Times to play: 0 forever, n plays n times. 1 for stills. */
    loop: number;
}
interface DecodeOptions {
    /** Stop decoding after this many frames (no error). Default 500. */
    maxFrames?: number;
    /** A width × height above this throws. Default 100_000_000. Animations also stop early, without an error, once their frames hold four times this many pixels in all. */
    maxPixels?: number;
    /** Turn JPEGs upright by their EXIF orientation (1–8). Default true. */
    orientation?: boolean;
}

/** Inflates raw DEFLATE data (no zlib header). `expectedSize`, if known, saves growing the output. */
declare function inflateRaw(data: Uint8Array, expectedSize?: number): Uint8Array;
/** Inflates a zlib-wrapped DEFLATE stream (as in PNG). `expectedSize`, if known, saves growing the output. */
declare function inflate(data: Uint8Array, expectedSize?: number): Uint8Array;

/** The format of an image, by its first bytes; null if it is none this module decodes. */
declare function imageFormat(bytes: Uint8Array): ImageFormat | null;
/**
 * Decodes an image to RGBA frames: one for a still, every frame (composited) for an animated GIF or APNG. JPEGs are turned
 * upright by their EXIF orientation unless `orientation` is false. Throws an Error for a format it does not know, a file
 * too corrupt to read, or an image above `maxPixels`; a file cut short decodes as far as it goes.
 */
declare function decodeImage(bytes: Uint8Array | ArrayBuffer, options?: DecodeOptions): DecodedImage;

export { type DecodeOptions, type DecodedFrame, type DecodedImage, type ImageFormat, decodeImage, imageFormat, inflate, inflateRaw };
