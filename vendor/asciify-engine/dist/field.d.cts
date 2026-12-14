import { G as GlyphFieldOptions, a as GlyphField, F as FieldEffect } from './glyph-field-DA19r5vM.cjs';
export { D as DEFAULT_FIELD_FLUID, b as DEFAULT_FIELD_LANTERN, c as DEFAULT_FIELD_POST, d as DEFAULT_FIELD_SETTINGS, e as DEFAULT_FIELD_TRAIL, f as FIELD_HOVERS, g as FIELD_MARKS, h as FIELD_PHOTO_CHARSET, i as FIELD_SCENES, j as FIELD_SURFACES, k as FIELD_TAPS, l as FieldClearElement, m as FieldClearRects, n as FieldClearZone, o as FieldColor, p as FieldEffectParams, q as FieldEffectSpec, r as FieldFit, s as FieldFluidOptions, t as FieldHover, u as FieldLanternOptions, v as FieldMark, w as FieldPostOptions, x as FieldScene, y as FieldSource, z as FieldSurface, A as FieldTap, B as FieldTrailOptions, C as GlyphFieldInput, E as GlyphFieldSettings, M as MAX_EFFECT_PARAMS, H as MAX_FIELD_EFFECTS, I as MAX_FX_TAPS, J as activeFieldHover, K as defineFieldEffect, L as fieldCellLayout, N as fieldClearFromRects, O as fieldGlyphs, P as fieldLevels, Q as fieldSourceRect, R as glyphFieldTier, S as isGlyphFieldSupported, T as isWideCharset, U as normalizeFieldSettings, V as prewarmGlyphAtlas } from './glyph-field-DA19r5vM.cjs';
export { H as FieldHoverScope } from './hover-guide-DdFnAnfU.cjs';
export { i as isWideGlyph } from './characters-BnlFrZyS.cjs';

/**
 * Mounts a glyph field on `canvas`: on the page, or with `worker: true` in a worker where the browser and the options allow
 * (see `GlyphFieldOptions.worker`).
 */
declare function mountGlyphField(canvas: HTMLCanvasElement, options?: GlyphFieldOptions): GlyphField;

/** Whether this page can draw a field in a worker: a canvas that hands its drawing over, and WebGL2 on an OffscreenCanvas. */
declare function fieldWorkerSupported(): boolean;

/**
 * `<asciify-field>`: a glyph field as an HTML element, for any framework or none (React 19, Vue, Svelte, Astro, Angular,
 * plain HTML). Defined only when asked, with `defineAsciifyField()`, so importing does nothing and server rendering is safe.
 *
 * ```html
 * <asciify-field src="/hero.mp4" hover="fluid" cell-size="10" worker style="height: 60vh"></asciify-field>
 * ```
 *
 * Every attribute is a field option in kebab case (`cell-size` is `cellSize`): numbers, `true`/`false`, JSON for objects
 * (`lantern='{"radius":0.3}'`) and a bare attribute for true. `src` is the source; `label` names it for assistive technology.
 * Options an attribute cannot hold (an element as source, `effects`, `clear`) go in the `options` property, and `field` is
 * the mounted `GlyphField` (`pulse()`, `pointer()`, `redraw()` …). Children are laid over the field.
 */
interface AsciifyFieldElement extends HTMLElement {
    /** Options set as a property, merged over the attributes. */
    options: GlyphFieldOptions;
    /** The mounted field, or null before it mounts and after the element leaves the page. */
    readonly field: GlyphField | null;
    /** Resolves once the field has drawn its first frame. */
    readonly ready: Promise<void>;
}
/**
 * Registers `<asciify-field>` (or `tag`) with the page's custom elements. Safe to call more than once and where there is no
 * DOM (it returns false there). Returns true once the element is defined.
 */
declare function defineAsciifyField(tag?: string): boolean;

/**
 * Ready-made pointer responses written as field effects, beside the built-in `fluid`, `lantern` and `trail`. Each call makes
 * an effect of its own, with live `params` to tune or tween. They are also the worked examples for writing your own.
 */
/** A gravity well under the pointer: the picture bends round a dark core with a bright rim, as light does round a black hole. */
declare function gravityHover(params?: {
    radius?: number;
    strength?: number;
}): FieldEffect<{
    radius: number;
    strength: number;
}>;
/** Rings that travel out from the pointer and fade, lifting the characters as they pass. */
declare function rippleHover(params?: {
    radius?: number;
    strength?: number;
    speed?: number;
}): FieldEffect<{
    radius: number;
    strength: number;
    speed: number;
}>;
/** The characters near the pointer shuffle to other characters and flicker, like type coming loose. */
declare function scatterHover(params?: {
    radius?: number;
    strength?: number;
    steps?: number;
}): FieldEffect<{
    radius: number;
    strength: number;
    steps: number;
}>;
/** The ready-made hover effects by name, for a `cursor` set from data. */
declare const FIELD_HOVER_EFFECTS: {
    readonly gravity: typeof gravityHover;
    readonly ripple: typeof rippleHover;
    readonly scatter: typeof scatterHover;
};
type FieldHoverEffectName = keyof typeof FIELD_HOVER_EFFECTS;

/**
 * What every glyph field on a page shares: one WebGL2 context drawing off screen, one frame loop, one set of page listeners
 * and observers, and the programs and glyph atlases built in that context. Each field draws its frame into the shared
 * context and copies it to its own canvas with a 2D blit, so a page with many fields holds one context: no per-field context
 * creation or teardown, no browser context limit, and fields stay ordinary canvases in the page's own stacking and clipping.
 */
type Locations = Record<string, WebGLUniformLocation | null>;
interface SharedProgram {
    program: WebGLProgram;
    locations: Locations | null;
    fragment: WebGLShader;
}
interface SharedAtlas {
    key: string;
    texture: WebGLTexture;
    refs: number;
    final: boolean;
    users: Set<() => void>;
    bytes: number;
}
type Task = (now: number) => void;
/** How many times longer ambient motion waits between frames right now: 1, or 2 to 3 while frames are expensive. */
declare const ambientFactor: () => number;
/** Runs `task` in the next shared frame. A task asked for twice in one frame runs once. */
declare function requestFieldFrame(task: Task): void;
declare function cancelFieldFrame(task: Task): void;
interface PointerClient {
    /** Where to read the pointer: the window, or an element whose events (bubbling from its content) count. */
    target: HTMLElement | Window;
    move(event: PointerEvent): void;
    /** The pointer left the target, or the page. */
    leave(): void;
    /** False while the field cannot be under the pointer (scrolled away), so moves elsewhere skip it. */
    near?(): boolean;
    inside?: boolean;
}
/**
 * Pointer moves over the target, through the page's one listener. A target in a shadow root, or in another document, is
 * listened to directly: the page's listener can't see into either. Returns the unsubscribe.
 */
declare function watchPointer(client: PointerClient): () => void;
/** The tab shown or hidden. */
declare const watchVisibility: (fn: () => void) => () => void;
/** `prefers-reduced-motion` changed. */
declare const watchMotionPreference: (fn: () => void) => () => void;
/** The colour scheme, or a class or attribute theme on the root, changed. */
declare const watchTheme: (fn: () => void) => () => void;
/** A dialog closed, which may uncover fields that stopped behind it. */
declare function watchDialogClose(fn: () => void): () => void;
/**
 * True while an open modal dialog hides `element`: the dialog's own box covers it and the element is not inside it. A
 * full-screen modal stops the fields behind it; a small one over a hero leaves the hero moving. A modal's backdrop
 * is not measurable, so it never counts.
 */
declare function coveredByModal(element: Element): boolean;
/** Calls `fn` once `element` is no longer covered by a modal (checked every 250 ms, and on any dialog's close). */
declare function whenUncovered(element: Element, fn: () => void): void;
type GlCanvas = OffscreenCanvas | HTMLCanvasElement;
/**
 * A context's render scale: GPU time per frame where the browser reports it (a timer query), else the loop's frame gaps,
 * steps the scale down when frames fall behind and back up when they have room. The page's shared context has one; a field
 * drawing with a context of its own has its own.
 */
declare class FrameScale {
    private gl;
    private onChange;
    /** Index into SCALES; 0 is full resolution. */
    level: number;
    /** At the lowest render scale and still over budget: ambient motion slows down too. */
    overloaded: boolean;
    private timer;
    private queries;
    private open;
    private drew;
    private gpuMs;
    private cpuMs;
    private changedAt;
    private checkedAt;
    private frameNo;
    constructor(gl: WebGL2RenderingContext, onChange: () => void);
    /** A frame starts drawing: times one frame in eight on the GPU where the browser can. Once a frame, however many draws. */
    begin(): void;
    /** After a frame: its main-thread cost, the GPU times that have come in, and the scale. */
    end(now: number, cpu: number): void;
    /** A frame the context could not draw (lost). */
    skip(): void;
    /** Forgets timings and queries (the context was lost or replaced). */
    reset(): void;
    private adapt;
    get scale(): number;
    get atMinimum(): boolean;
}
declare class FieldContext {
    gl: WebGL2RenderingContext;
    canvas: GlCanvas;
    lost: boolean;
    /** The render scale every field drawing through this context shares. */
    frames: FrameScale;
    private programs;
    private atlases;
    private vertex;
    private vao;
    private clients;
    private parallel;
    private lostTimer;
    renderer: string;
    constructor();
    private create;
    private forgetState;
    private onLost;
    private onRestored;
    private restored;
    private reset;
    private idleTimer;
    join(client: FieldClient): void;
    leave(client: FieldClient): void;
    private dispose;
    /** The program for a fragment shader, linked once per context. Linking finishes in the browser's compiler. */
    program(fragment: string): SharedProgram;
    /** True once linked; collects uniform locations then. Throws if linking failed. */
    linked(entry: {
        program: WebGLProgram;
        locations: Locations | null;
        fragment?: WebGLShader;
    }, wait?: boolean): boolean;
    get canCompileInParallel(): boolean;
    vertexArray(): WebGLVertexArrayObject;
    /**
     * The glyph atlas for `key`, painted once and shared by every field drawing the same glyphs at the same size. `final` is
     * false when the font was still loading; the first field that sees it arrive repaints it for all.
     */
    atlas(key: string, paint: () => {
        image: TexImageSource;
        final: boolean;
    }, user: () => void): SharedAtlas;
    /** True when the atlas for `key` exists, in use or spare. */
    hasAtlas(key: string): boolean;
    paintAtlas(entry: SharedAtlas, paint: () => {
        image: TexImageSource;
        final: boolean;
    }): void;
    releaseAtlas(entry: SharedAtlas | null, user: () => void): void;
    /** Deletes unused atlases past the spare count, oldest first, and all of them while over the memory budget. */
    private evictAtlases;
    /** Shrinks the shared drawing buffer once the largest field it was grown for has gone. */
    private fit;
    /** GPU memory the page's fields hold now, in bytes (see FIELD_MEMORY_BUDGET). */
    get bytes(): number;
    get overBudget(): boolean;
    /** Room for another field: a margin under the budget, so fields at its edge don't mount and release in turn. */
    get roomy(): boolean;
    /** Readies the shared drawing buffer for a frame of this size; it only grows, in steps, so fields rarely resize it. */
    begin(width: number, height: number): void;
    /** Copies the frame just drawn (the bottom-left `width` x `height` of the shared buffer) to a field's canvas. */
    present(target: CanvasRenderingContext2D, width: number, height: number): void;
    /** After each shared frame: collects GPU time where the browser reports it, else main-thread draw time, and sets the scale. */
    endFrame(now: number): void;
    get level(): number;
    get overloaded(): boolean;
    get scale(): number;
    get atMinimum(): boolean;
}
interface FieldClient {
    lost(): void;
    restored(): void;
    rescale(): void;
    /** The field's frame in device pixels. */
    size(): [number, number];
    /** GPU memory the field holds of its own, in bytes. */
    bytes(): number;
}
/** The page's shared context if one exists, without making one. */
declare const currentFieldContext: () => FieldContext | null;
/** True for a field canvas drawn through the shared context: it holds no WebGL context of its own. */
declare const isSharedFieldCanvas: (canvas: object) => boolean;

export { type AsciifyFieldElement, FIELD_HOVER_EFFECTS, FieldEffect, type FieldHoverEffectName, GlyphField, GlyphFieldOptions, ambientFactor, cancelFieldFrame, coveredByModal, currentFieldContext, defineAsciifyField, fieldWorkerSupported, gravityHover, isSharedFieldCanvas, mountGlyphField, requestFieldFrame, rippleHover, scatterHover, watchDialogClose, watchMotionPreference, watchPointer, watchTheme, watchVisibility, whenUncovered };
