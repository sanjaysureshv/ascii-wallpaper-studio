import { b as StudioSettings, c as StudioInput, B as BLEND_MODES } from './model-R20QwvXp.cjs';
export { D as DEFAULT_STUDIO_PRINT, d as DEFAULT_STUDIO_SETTINGS, e as DITHER_ALGORITHMS, f as DitherAlgorithm, M as MAX_STUDIO_WARPS, g as STUDIO_CURVE_CHANNELS, h as STUDIO_PALETTES, i as STUDIO_PRINT_STYLES, j as STUDIO_PRINT_STYLE_IDS, S as STUDIO_STYLES, k as STUDIO_WARPS, l as StudioCurveChannel, m as StudioCurvePoint, n as StudioCurves, o as StudioLight, p as StudioMask, q as StudioPrintSettings, r as StudioPrintStyle, a as StudioStyle, s as StudioWarp, t as StudioWarpEdge, u as StudioWarpType, v as createStudioCurveLookup, w as isStudioPrintStyle, x as normalizeStudioCurve, y as normalizeStudioCurves, z as normalizeStudioPrint, A as normalizeStudioSettings, C as normalizeStudioWarps, E as parseStudioSettings, F as serializeStudioSettings, G as studioCrop, H as studioDimensions, I as studioGrid, J as updateStudioSettings } from './model-R20QwvXp.cjs';
export { C as CHARACTER_SETS, a as CharacterSetName, S as STUDIO_CHARACTER_SETS, W as WIDE_FONT, i as isWideGlyph, r as resolveCharset } from './characters-BnlFrZyS.cjs';
export { a as DEFAULT_HOVER, b as DEPRECATED_STUDIO_HOVERS, c as DEPRECATED_STUDIO_MOTIONS, D as DeprecatedHoverEffect, H as HOVER_CONTROLS, S as HoverEffect, L as LegacyAmbientMotion, d as STUDIO_HOVERS, M as STUDIO_MOTIONS, r as resolveHover } from './hover-catalog-CrmxlmUe.cjs';
export { a as HOVER_SCOPES, H as HoverScope } from './hover-guide-DdFnAnfU.cjs';
export { S as STUDIO_ANIMATION_PRESETS, a as StudioAnimationPreset } from './animation-presets-CzM3jLT6.cjs';

declare const STUDIO_LOOKS: {
    id: string;
    name: string;
    description: string;
    settings: StudioSettings;
}[];
/** Return independent state; applying or editing a look never mutates its preset. */
declare function studioLook(id: string): StudioSettings;
declare function restyleStudio(current: StudioSettings, random?: () => number): StudioSettings;

type StudioSource = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap;
declare function studioSourceSize(s: StudioSource): [number, number];
/** 1st and 99th luminance percentiles of the opaque sampled cells. */
declare function studioLevels(pixels: Uint8ClampedArray): [number, number];
/**
 * Ink-aware gamma for the stretched tones: lifts the subject's mean tone (cells above the near-black ground)
 * toward half ink, within gentle bounds, so mid-tones land on glyphs with visible coverage. Bright sources keep
 * the mild minimum lift; it never darkens.
 */
declare function studioToneGamma(pixels: Uint8ClampedArray, low: number, high: number): number;
/**
 * Tone (0–255) to glyph index by measured ink: each glyph's coverage is normalised across the ramp and every tone
 * takes the glyph whose ink is nearest, after the mid-tone lift. Returns null when the coverage cannot be read.
 */
declare function inkIndexLookup(coverage: number[], gamma?: number): Uint8Array | null;
/** Reusable bounded renderer. Call configure only when settings change; render owns no RAF. */
declare function createStudioRenderer(canvas: HTMLCanvasElement, settings?: unknown, limits?: {
    maxDimension?: number;
    maxCells?: number;
    pixelRatio?: number;
}): {
    canvas: HTMLCanvasElement;
    render: (source: StudioSource, time?: number, requestedWidth?: number, requestedHeight?: number, motionTime?: number) => void;
    /** Change raster scale without adding logical cells or remounting media. */
    setPixelRatio(ratio: number): void;
    readonly pixelRatio: number;
    setBudget(cells: number): void;
    readonly maxCells: number;
    configure(input: unknown): void;
    pointer: (x: number, y: number, time: number) => void;
    leave(): void;
    readonly active: boolean;
    readonly settings: StudioSettings;
    readonly capabilities: {
        gpuFinish: boolean;
    };
    invalidate(): void;
    destroy(): void;
};

/** Ordered/screen algorithms eligible for 60fps WebGL2 fragment shader acceleration. */
declare function isGpuDitherAlgorithm(algorithm: string): boolean;
interface StudioGpuDither {
    readonly canvas: HTMLCanvasElement;
    render(sourceCanvas: HTMLCanvasElement, cols: number, rows: number, settings: StudioSettings['dither'], time: number): boolean;
    destroy(): void;
}
/**
 * WebGL2 60fps ordered/blue-noise/halftone dither accelerator for Studio live video & interactive scrubbing.
 * Supports linear-light γ 2.2 and perceptual OKLab palette matching directly in GLSL.
 * Returns `null` when WebGL2 is unavailable (e.g., headless Node or software environments).
 */
declare function createStudioGpuDither(): StudioGpuDither | null;

interface StudioMedia {
    source: StudioSource;
    width: number;
    height: number;
    duration: number;
    animated: boolean;
    seek(time: number, signal?: AbortSignal): Promise<void>;
    frame(time: number): StudioSource;
    destroy(): void;
}
/** Local File or permitted CORS URL. Caller owns destroy; URLs created here are revoked. */
declare function loadStudioMedia(input: File | string, signal?: AbortSignal): Promise<StudioMedia>;

type StudioExportFormat = "png" | "jpeg" | "mp4" | "webm" | "gif";
interface StudioExportOptions {
    format: StudioExportFormat;
    width: number;
    height: number;
    duration?: number;
    /** Timeline position for a still image. Animations start at zero. */
    time?: number;
    /** For still exports, use the mounted preview's motionTime after speed edits. */
    motionTime?: number;
    fps?: number;
    quality?: number;
    signal?: AbortSignal;
    onProgress?: (progress: number) => void;
    maxCells?: number;
    /** Preview canvas width, for identical cell density when upscaling. */
    referenceWidth?: number;
}
interface StudioExportSource {
    frame(time: number, signal?: AbortSignal): StudioSource | Promise<StudioSource>;
}
/** A separate renderer preserves preview state. Video sources must also be independent. */
declare function exportStudio(source: StudioExportSource, settings: StudioSettings, options: StudioExportOptions): Promise<Blob>;

interface MountStudioOptions {
    settings?: StudioInput;
    width?: number;
    height?: number;
    fps?: number;
    maxDimension?: number;
    maxCells?: number;
    adaptive?: boolean;
    onQualityChange?: (maxCells: number) => void;
    signal?: AbortSignal;
    onError?: (error: Error) => void;
    onFrame?: (time: number, costMs: number) => void;
}
/** Mount one source, update serializable settings, and destroy on unmount. */
declare function mountStudio(canvas: HTMLCanvasElement, source: File | string, options?: MountStudioOptions): Promise<{
    canvas: HTMLCanvasElement;
    media: StudioMedia;
    update(next: StudioInput): void;
    resize(w: number, h: number, pixelRatio?: number): void;
    pause(value?: boolean): void;
    seek(seconds: number): Promise<void>;
    redraw(): void;
    readonly time: number;
    /** Independent serializable snapshot; edits must go through update(). */
    readonly settings: StudioSettings;
    /** Ambient phase of the last displayed frame, preserved across speed edits. */
    readonly motionTime: number;
    readonly paused: boolean;
    setAdaptive(enabled: boolean): void;
    setBudget(cells: number): void;
    readonly pixelRatio: number;
    readonly maxCells: number;
    readonly capabilities: {
        gpuFinish: boolean;
    };
    destroy: () => void;
}>;
/** Takes ownership of media. Use a second media instance for export. */
declare function mountStudioMedia(canvas: HTMLCanvasElement, media: StudioMedia, options?: MountStudioOptions): {
    canvas: HTMLCanvasElement;
    media: StudioMedia;
    update(next: StudioInput): void;
    resize(w: number, h: number, pixelRatio?: number): void;
    pause(value?: boolean): void;
    seek(seconds: number): Promise<void>;
    redraw(): void;
    readonly time: number;
    /** Independent serializable snapshot; edits must go through update(). */
    readonly settings: StudioSettings;
    /** Ambient phase of the last displayed frame, preserved across speed edits. */
    readonly motionTime: number;
    readonly paused: boolean;
    setAdaptive(enabled: boolean): void;
    setBudget(cells: number): void;
    readonly pixelRatio: number;
    readonly maxCells: number;
    readonly capabilities: {
        gpuFinish: boolean;
    };
    destroy: () => void;
};

declare const loaders: {
    Standard: () => Promise<{
        default: string;
    }>;
    Slant: () => Promise<{
        default: string;
    }>;
    Small: () => Promise<{
        default: string;
    }>;
    Big: () => Promise<{
        default: string;
    }>;
    Banner: () => Promise<{
        default: string;
    }>;
    Block: () => Promise<{
        default: string;
    }>;
    Bubble: () => Promise<{
        default: string;
    }>;
    Digital: () => Promise<{
        default: string;
    }>;
    Doom: () => Promise<{
        default: string;
    }>;
    Lean: () => Promise<{
        default: string;
    }>;
    Mini: () => Promise<{
        default: string;
    }>;
    Script: () => Promise<{
        default: string;
    }>;
    Shadow: () => Promise<{
        default: string;
    }>;
    Speed: () => Promise<{
        default: string;
    }>;
    Starwars: () => Promise<{
        default: string;
    }>;
    Stop: () => Promise<{
        default: string;
    }>;
    Straight: () => Promise<{
        default: string;
    }>;
    Thin: () => Promise<{
        default: string;
    }>;
    ThreeD: () => Promise<{
        default: string;
    }>;
    Univers: () => Promise<{
        default: string;
    }>;
    Wavy: () => Promise<{
        default: string;
    }>;
    AnsiShadow: () => Promise<{
        default: string;
    }>;
    Colossal: () => Promise<{
        default: string;
    }>;
    Banner3: () => Promise<{
        default: string;
    }>;
    Isometric1: () => Promise<{
        default: string;
    }>;
    Ghost: () => Promise<{
        default: string;
    }>;
    Graffiti: () => Promise<{
        default: string;
    }>;
    Larry3D: () => Promise<{
        default: string;
    }>;
    Ogre: () => Promise<{
        default: string;
    }>;
    Bloody: () => Promise<{
        default: string;
    }>;
    Cyberlarge: () => Promise<{
        default: string;
    }>;
};
declare const STUDIO_TEXT_FONTS: (keyof typeof loaders)[];
declare function createStudioText(text: string, font?: keyof typeof loaders, ink?: string, background?: string | null): Promise<{
    canvas: HTMLCanvasElement;
    ascii: string;
}>;

declare const STUDIO_EXTRA_STYLE_IDS: readonly ["mercury", "prism", "foil", "silk", "foveated", "intaglio", "keycap", "topography", "flow", "truchet", "schematic", "sketch", "neon", "neongrid", "lattice", "isometric", "thermal", "cyanotype", "duotone", "warhol", "lofi", "comic", "posterize", "mezzotint", "pixelsort", "anaglyph", "glitch"];
type StudioExtraStyle = typeof STUDIO_EXTRA_STYLE_IDS[number];
declare const isStudioExtraStyle: (style: string) => style is StudioExtraStyle;
declare const STUDIO_EXTRA_STYLES: readonly {
    value: StudioExtraStyle;
    label: string;
    description: string;
}[];

declare const MAX_STUDIO_LAYERS = 8;
interface StudioLayerPlacement {
    /** Normalized center and size in the project canvas. */
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    flipX: boolean;
    flipY: boolean;
}
interface StudioProjectLayer {
    id: string;
    name: string;
    source: string;
    visible: boolean;
    opacity: number;
    blend: typeof BLEND_MODES[number];
    placement: StudioLayerPlacement;
    settings: StudioSettings;
}
interface StudioProject {
    kind: 'asciify-project';
    version: 1;
    width: number;
    height: number;
    background: string | null;
    pointerMode: 'top' | 'all';
    layers: StudioProjectLayer[];
}
type StudioLayerInput = Pick<StudioProjectLayer, 'id' | 'source'> & Partial<Omit<StudioProjectLayer, 'id' | 'source' | 'placement' | 'settings'>> & {
    placement?: Partial<StudioLayerPlacement>;
    settings?: StudioInput;
};
type StudioLayerPatch = Partial<Omit<StudioLayerInput, 'id'>>;
type StudioProjectInput = Partial<Omit<StudioProject, 'layers'>> & {
    layers?: StudioLayerInput[];
};
/** A project contains asset keys, never source files, URLs or executable code. */
declare function normalizeStudioProject(input?: unknown): StudioProject;
declare function updateStudioProjectLayer(project: StudioProject, id: string, patch: StudioLayerPatch): StudioProject;
declare const serializeStudioProject: (project: StudioProject) => string;
declare function parseStudioProject(json: string): StudioProject;
/** No pixel readback: pointer picking uses transformed rectangular layer bounds. */
declare function studioLayerPoint(layer: StudioProjectLayer, x: number, y: number, width: number, height: number): [number, number];
declare function visibleStudioLayers(project: StudioProject): StudioProjectLayer[];
/** A shared budget prevents each extra layer from multiplying the work ceiling. */
declare function studioProjectBudget(project: StudioProject, maxCells?: number, maxRasterPixels?: number, width?: number, height?: number): {
    id: string;
    maxCells: number;
    width: number;
    height: number;
}[];

interface StudioProjectLimits {
    maxDimension?: number;
    maxCells?: number;
    maxRasterPixels?: number;
    pixelRatio?: number;
}
type StudioProjectFrames = ReadonlyMap<string, StudioSource>;
/** Reusable composition renderer. No RAF, event listeners, loading or media ownership. */
declare function createStudioProjectRenderer(canvas: HTMLCanvasElement, input?: unknown, limits?: StudioProjectLimits): {
    canvas: HTMLCanvasElement;
    render(frames: StudioProjectFrames, time?: number, width?: number, height?: number, motionTimes?: Readonly<Record<string, number>>): boolean;
    configure(next: unknown): void;
    pointer(x: number, y: number, time: number): void;
    leave(): void;
    invalidate(source?: string): void;
    setBudget(value: number): void;
    setPixelRatio(value: number): void;
    readonly maxCells: number;
    readonly pixelRatio: number;
    readonly quality: {
        id: string;
        maxCells: number;
        width: number;
        height: number;
    }[];
    readonly active: boolean;
    destroy(): void;
};

interface StudioProjectTextSource {
    text: string;
    font?: Parameters<typeof createStudioText>[1];
    ink?: string;
}
type StudioProjectSource = File | string | StudioProjectTextSource;
type StudioProjectSources = Readonly<Record<string, StudioProjectSource>>;
type StudioProjectMedia = ReadonlyMap<string, StudioMedia>;

interface MountStudioProjectOptions extends StudioProjectLimits {
    fps?: number;
    adaptive?: boolean;
    signal?: AbortSignal;
    onFrame?: (time: number, costMs: number) => void;
    onError?: (error: Error) => void;
    onQualityChange?: (maxCells: number) => void;
}
declare function mountStudioProject(canvas: HTMLCanvasElement, input: StudioProjectInput, sources: StudioProjectSources, options?: MountStudioProjectOptions): Promise<{
    canvas: HTMLCanvasElement;
    readonly project: StudioProject;
    readonly time: number;
    readonly motionTimes: {
        [x: string]: number;
    };
    readonly paused: boolean;
    readonly maxCells: number;
    readonly pixelRatio: number;
    readonly quality: {
        id: string;
        maxCells: number;
        width: number;
        height: number;
    }[];
    update: (next: StudioProjectInput) => void;
    updateLayer: (id: string, patch: StudioLayerPatch) => void;
    resize(w: number, h: number, pixelRatio?: number): void;
    pause(value?: boolean): void;
    seek(seconds: number): Promise<void>;
    redraw(): void;
    setBudget(value: number): void;
    setAdaptive(value: boolean): void;
    destroy: () => void;
}>;
/** Takes ownership of the supplied media. One shared RAF drives all layers. */
declare function mountStudioProjectMedia(canvas: HTMLCanvasElement, input: StudioProjectInput, media: StudioProjectMedia, options?: MountStudioProjectOptions): {
    canvas: HTMLCanvasElement;
    readonly project: StudioProject;
    readonly time: number;
    readonly motionTimes: {
        [x: string]: number;
    };
    readonly paused: boolean;
    readonly maxCells: number;
    readonly pixelRatio: number;
    readonly quality: {
        id: string;
        maxCells: number;
        width: number;
        height: number;
    }[];
    update: (next: StudioProjectInput) => void;
    updateLayer: (id: string, patch: StudioLayerPatch) => void;
    resize(w: number, h: number, pixelRatio?: number): void;
    pause(value?: boolean): void;
    seek(seconds: number): Promise<void>;
    redraw(): void;
    setBudget(value: number): void;
    setAdaptive(value: boolean): void;
    destroy: () => void;
};

interface StudioProjectExportOptions extends Omit<StudioExportOptions, 'motionTime'> {
    /** Phase snapshot from a mounted project, for a still after speed edits. */
    motionTimes?: Readonly<Record<string, number>>;
    /** Combined child-raster budget, distinct from the shared character budget. */
    maxRasterPixels?: number;
}
/** Loads independent assets and never seeks, pauses or destroys a live preview. */
declare function exportStudioProject(input: StudioProjectInput, sources: StudioProjectSources, options: StudioProjectExportOptions): Promise<Blob>;

export { BLEND_MODES, MAX_STUDIO_LAYERS, type MountStudioOptions, type MountStudioProjectOptions, STUDIO_EXTRA_STYLES, STUDIO_EXTRA_STYLE_IDS, STUDIO_LOOKS, STUDIO_TEXT_FONTS, type StudioExportFormat, type StudioExportOptions, type StudioExportSource, type StudioExtraStyle, type StudioGpuDither, StudioInput, type StudioLayerInput, type StudioLayerPatch, type StudioLayerPlacement, type StudioMedia, type StudioProject, type StudioProjectExportOptions, type StudioProjectFrames, type StudioProjectInput, type StudioProjectLayer, type StudioProjectLimits, type StudioProjectMedia, type StudioProjectSource, type StudioProjectSources, type StudioProjectTextSource, StudioSettings, type StudioSource, createStudioGpuDither, createStudioProjectRenderer, createStudioRenderer, createStudioText, exportStudio, exportStudioProject, inkIndexLookup, isGpuDitherAlgorithm, isStudioExtraStyle, loadStudioMedia, mountStudio, mountStudioMedia, mountStudioProject, mountStudioProjectMedia, normalizeStudioProject, parseStudioProject, restyleStudio, serializeStudioProject, studioLayerPoint, studioLevels, studioLook, studioProjectBudget, studioSourceSize, studioToneGamma, updateStudioProjectLayer, visibleStudioLayers };
