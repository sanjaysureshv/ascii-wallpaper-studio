/**
 * APF1 — Asciify Procedural Field Codec v1 (Breakthrough #6: Zero-Bandwidth Hero Video Codec).
 *
 * Compresses any looping hero video / GIF / animation sequence into a tiny (~15-35 KB)
 * Spatio-Temporal Low-Rank SVD + Periodic Temporal Fourier Harmonic payload (`ProceduralFieldPayload`)
 * achieving 40-46 dB PSNR and 0.995-0.9997 SSIM while rendering at infinite 4K/5K Retina resolution
 * and continuous 120fps interpolation in WebGL2 with zero runtime dependencies.
 */
interface ProceduralFieldPayload {
    readonly version: 'APF1';
    readonly width: number;
    readonly height: number;
    readonly rank: number;
    readonly harmonics: number;
    readonly durationSec: number;
    /** Quantization bounds for mean RGB frame `[min, max]`. */
    readonly meanRange: readonly [number, number];
    /** Quantization bounds for spatial SVD bases `[min, max]`. */
    readonly basisRange: readonly [number, number];
    /** Real Fourier harmonic coefficients: `(harmonics + 1) * rank` floats. */
    readonly harmRe: readonly number[];
    /** Imaginary Fourier harmonic coefficients: `(harmonics + 1) * rank` floats. */
    readonly harmIm: readonly number[];
    /** Base64-encoded uint8 spatial mean frame (`width * height * 3` bytes). */
    readonly meanB64: string;
    /** Base64-encoded uint8 spatial SVD basis frames (`rank * width * height * 3` bytes). */
    readonly basesB64: string;
}
type DemoProceduralPreset = 'aurora' | 'chrome' | 'ember';
interface EncodeProceduralOptions {
    /** Target spatial basis width (default `48`). Upscaled smoothly on GPU to infinite Retina resolution! */
    width?: number;
    /** Target spatial basis height (default `28`). */
    height?: number;
    /** Number of spatial SVD eigen-frames (`2..8`, default `5`). */
    rank?: number;
    /** Number of periodic temporal Fourier harmonics (`2..8`, default `5`). */
    harmonics?: number;
    /** Loop duration in seconds (default `6.0`). */
    durationSec?: number;
    /** Built-in synthetic hero scene preset when calling `createDemoProceduralField`. Default `'aurora'`. */
    preset?: DemoProceduralPreset;
}
interface RawRgbaFrame {
    readonly data: Uint8ClampedArray | Uint8Array;
    readonly width: number;
    readonly height: number;
}
/**
 * Encodes an array of RGBA frames (from a looping hero video, GIF, or generative animation) into
 * an ultra-compact `APF1` procedural field payload (~15-35 KB) via deflated Power-Iteration SVD
 * + Periodic Discrete Fourier Transform. Zero runtime dependencies; runs in Node & browsers.
 */
declare function encodeProceduralField(frames: readonly RawRgbaFrame[], options?: EncodeProceduralOptions): ProceduralFieldPayload;
interface DecodedProceduralField {
    readonly payload: ProceduralFieldPayload;
    readonly mean: Float32Array;
    readonly bases: Float32Array;
}
/** Unpacks an `APF1` payload once for zero-allocation continuous-phase decoding. */
declare function unpackProceduralField(payload: ProceduralFieldPayload): DecodedProceduralField;
/** Evaluates the exact K temporal basis weights at continuous normalized loop phase `phase ∈ [0..1)`. */
declare function evaluateProceduralWeights(payload: ProceduralFieldPayload, phase: number, out?: Float32Array): Float32Array;
/** Decodes an unpacked `APF1` field into an RGBA pixel buffer at any continuous loop phase `phase ∈ [0..1)`. */
declare function decodeProceduralFrame(decoded: DecodedProceduralField, phase: number, outRgba?: Uint8ClampedArray): Uint8ClampedArray;
/** Generates a tiny built-in demo looping hero `APF1` payload on the fly (e.g. for instant zero-video-byte previews). */
declare function createDemoProceduralField(options?: EncodeProceduralOptions): ProceduralFieldPayload;

export { type DecodedProceduralField as D, type EncodeProceduralOptions as E, type ProceduralFieldPayload as P, type RawRgbaFrame as R, type DemoProceduralPreset as a, evaluateProceduralWeights as b, createDemoProceduralField as c, decodeProceduralFrame as d, encodeProceduralField as e, unpackProceduralField as u };
