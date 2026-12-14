import { c as AsciiGridOptions, a as AsciiGrid } from './grid-BdX-9CFY.cjs';
import { a as BlockMode } from './blocks-B0F5G8fC.cjs';

/**
 * A 3D model as `asciify-engine/model` draws it: one shared vertex array and triangles (or, with no triangles, a point
 * cloud), whatever file it came from. Parsers (parse.ts) fill it; renderers (render.ts in any runtime, gl.ts in the browser)
 * draw it.
 */
interface AsciiModel {
    /** x, y, z for each vertex, in the file's own units (drawings are framed to the model's bounds). */
    positions: Float32Array;
    /** A unit normal for each vertex (x, y, z), or null to have them worked out from the triangles. */
    normals: Float32Array | null;
    /** A colour for each vertex: linear r, g, b, 0 to 1. Null when the file has none. */
    colors: Float32Array | null;
    /** u, v for each vertex (glTF's convention: v down from the top of the image), or null. */
    uvs: Float32Array | null;
    /** Triangles, three vertex indices each. Empty for a point cloud. */
    indices: Uint32Array;
    /** Runs of `indices` (in indices, not triangles) drawn with one material. Covers every index; empty for a point cloud. */
    groups: ModelGroup[];
    /** Materials by index. Always at least one. */
    materials: ModelMaterial[];
    /** Axis-aligned bounds: min x, y, z then max x, y, z. */
    bounds: Float32Array;
    /** Which axis points up in the file: glTF, OBJ and PLY are usually y-up, STL (CAD, 3D printing) z-up. */
    up: 'y' | 'z';
    /** The format it was read from. */
    format: ModelFormat;
}
interface ModelGroup {
    /** First index in `indices` (a multiple of 3). */
    start: number;
    /** How many indices (a multiple of 3). */
    count: number;
    /** Index into `materials`. */
    material: number;
}
interface ModelMaterial {
    name: string;
    /** Linear base colour and alpha, 0 to 1 (glTF's baseColorFactor, OBJ's Kd and d). */
    color: [number, number, number, number];
    /** Light the surface gives off itself, linear (glTF's emissiveFactor, OBJ's Ke). */
    emissive: [number, number, number];
    /** The base colour texture, if any: sampled at the vertices' uvs and multiplied by `color`. */
    texture: ModelTexture | null;
    /** Drawn from both sides (glTF's doubleSided). Renderers draw every triangle from both sides anyway; kept for reference. */
    doubleSided: boolean;
}
interface ModelTexture {
    /** The encoded image (PNG or JPEG) when the file holds it or it was read; null until then. */
    bytes: Uint8Array | null;
    /** Its MIME type when known ('image/png', 'image/jpeg'). */
    mimeType: string | null;
    /** Its path relative to the model file, when it lives outside it. */
    uri: string | null;
    /** The decoded picture, RGBA (sRGB), once decoded (decodeModelTextures). */
    image: {
        width: number;
        height: number;
        data: Uint8Array;
    } | null;
    /** How uvs outside 0 to 1 are taken: 'repeat' (default), 'clamp' or 'mirror'. */
    wrap: 'repeat' | 'clamp' | 'mirror';
}
type ModelFormat = 'glb' | 'gltf' | 'obj' | 'stl' | 'ply' | 'shape';

/**
 * Normals for a model that has none. Positions are welded first, so faces meeting at a point share it whatever their uvs or
 * colours; each face counts by its angle at the corner, and faces meeting at more than the crease angle keep apart, so a cube
 * stays sharp and a sphere smooth. A vertex is split once for each normal its corners end up with. Point clouds have no faces
 * to work from and are left as they are.
 */

/**
 * Fills in normals where the model has none: positions welded, face normals weighted by angle, split where faces meet at
 * more than `creaseAngle` degrees (default 40), so a cube stays sharp and a sphere smooth. Returns a new model; vertex
 * colours, uvs and groups are carried over. A model that has normals, or no triangles, comes back as it is (pass
 * `{ ...model, normals: null }` to work them out again).
 */
declare function withNormals(model: AsciiModel, creaseAngle?: number): AsciiModel;

/**
 * Reading models for asciify-engine/model: glTF 2.0 (.gltf and .glb), OBJ with its MTL, STL and PLY, from bytes or text,
 * into one `AsciiModel`; loadModel also fetches (or reads) the files a model refers to. Plain code over bytes, with no DOM
 * and no Node modules, so it runs in Node, browsers, workers and edge runtimes alike, and does nothing at import.
 */

/**
 * Which format `bytes` hold, or null. Signatures decide first (a GLB's magic, a PLY header, a binary STL's size, glTF JSON
 * with "asset"), then the name's extension, then the text: ASCII STL's solid and facet, OBJ's keywords.
 */
declare function modelFormat(bytes: Uint8Array, name?: string): ModelFormat | null;
interface ParseModelOptions {
    /** Skip sniffing: read the data as this format. */
    format?: ModelFormat;
    /** The file's name, for the extension hint and error messages. */
    name?: string;
    /**
     * Other files the model refers to, by the path written in it (glTF .bin buffers and images, OBJ .mtl files and
     * textures). Found by that path, cleaned of `./` and backslashes, percent-decoded, or by file name alone.
     */
    resources?: Record<string, Uint8Array | string>;
}
/**
 * Reads a model from its bytes (or text, for OBJ, ASCII STL, ASCII PLY and .gltf JSON). Files it refers to come from
 * `resources`; a glTF buffer that is missing is an error, a missing MTL or texture is not (the model is drawn without it).
 * Errors start with the format: `OBJ: face refers to vertex 120 of 100 (line 7)`.
 */
declare function parseModel(data: Uint8Array | ArrayBuffer | string, options?: ParseModelOptions): AsciiModel;
interface LoadModelOptions {
    /** Skip sniffing: read the data as this format. */
    format?: ModelFormat;
    /** The file's name, for the format hint and error messages; taken from the URL or the File when not given. */
    name?: string;
    /**
     * Reads a file, given its path resolved against the model's (default: fetch): the model itself when `source` is a path or
     * URL, and the files it refers to. In Node, pass one that reads from disk: `read: path => readFile(path)`.
     */
    read?: (uri: string) => Promise<Uint8Array>;
    /** The fetch to read with when `read` is not given (default: the global one). */
    fetch?: typeof fetch;
}
/**
 * Fetches (or reads) a model and everything it refers to: external glTF buffers and images, OBJ's .mtl files and their
 * textures, a PLY's texture. `source` is a URL or path, a File or Blob, or the model's bytes (pass `name` and `read` so its
 * references can be found). References are followed wherever the model points, absolute URLs and parent folders included:
 * for models from people you do not trust, on a server, pass a `read` that refuses what it should not serve.
 */
declare function loadModel(source: string | URL | Uint8Array | ArrayBuffer | Blob, options?: LoadModelOptions): Promise<AsciiModel>;
/**
 * Decodes each texture's bytes into `image` with the decoder given (asciify-engine/decode's, or your own). Textures it
 * cannot decode (it returns null or throws) are left without an image; one texture shared by several materials is decoded
 * once. Returns a new model; the one given is not changed.
 */
declare function decodeModelTextures(model: AsciiModel, decode: (bytes: Uint8Array, mimeType: string | null) => {
    width: number;
    height: number;
    data: Uint8Array;
} | null): AsciiModel;

interface ModelView {
    /** Turn about the model's up axis, degrees. Default 30. */
    yaw?: number;
    /** Tilt: positive looks down on the model from above, degrees. Default 20. */
    pitch?: number;
    /** Roll about the line of sight, degrees. Default 0. */
    roll?: number;
    /** Vertical field of view, degrees; 0 draws it orthographic. Default 30. */
    fov?: number;
    /** 1 frames the whole model; 2 is twice as close. Default 1. */
    zoom?: number;
    /** Which axis is up in the file. Default: the model's own (`model.up`). */
    up?: 'y' | 'z';
}
interface ModelLook {
    /** 'lit' (default); 'toon', lit in flat bands; 'normals', coloured by facing; 'depth', near is light. */
    shading?: 'lit' | 'toon' | 'normals' | 'depth';
    /** One colour for the whole model (a CSS hex colour), in place of its own colours and textures. */
    paint?: string | null;
    /** Where the key light comes from, in view space (x right, y up, z toward the viewer). Default [-0.7, 0.45, 0.55]. */
    light?: [number, number, number];
    /** Light everywhere, 0 to 1. Default 0.04, so the shadowed side reads dark. */
    ambient?: number;
    /** Light along the outline, against the background, 0 to 1. Default 0.3. */
    rim?: number;
    /** Highlights, 0 to 1. Default 0.3. */
    specular?: number;
    /** Dark lines where a surface passes in front of another and along sharp creases, 0 to 1. Default 0.65. */
    outline?: number;
    /** Behind the model: a CSS hex colour, or null for transparent (default). */
    background?: string | null;
    /** Overall brightness. Default 1. */
    exposure?: number;
}
interface ModelRenderOptions extends ModelView, ModelLook {
    /** Size in pixels. */
    width: number;
    height: number;
    /** Drawn this many times larger each way and averaged down, for smoother edges. Default 1. */
    samples?: number;
    /** A point cloud's points, in pixels across. Default: from how densely the points cover the model. */
    pointSize?: number;
    /** Height over width of one pixel, to draw straight into a grid's cells (6 × 10 pixels a 1 × 2 cell is 1.2). Default 1. */
    pixelAspect?: number;
}
/** RGBA pixels, sRGB, straight alpha: an `AsciiPixels` for `toAsciiGrid` and the other converters. */
interface RenderedModel {
    data: Uint8Array;
    width: number;
    height: number;
    channels: 4;
}
/** Draws a model into RGBA pixels. Pure computation: no DOM, no GPU. */
declare function renderModel(input: AsciiModel, options: ModelRenderOptions): RenderedModel;
/** Frames of the model turning about its up axis: `frames` views, `turn` degrees in all (default 360), from `yaw`. */
declare function modelFrames(model: AsciiModel, options: ModelRenderOptions & {
    frames?: number;
    turn?: number;
}): RenderedModel[];

interface ModelGridOptions extends Omit<ModelRenderOptions, 'width' | 'height' | 'background'>, Omit<AsciiGridOptions, 'mode' | 'cellAspect'> {
    /** Characters across. Default 80. */
    columns?: number;
    /** Rows. Default: a square view (`columns / cellAspect`). */
    rows?: number;
    /** Height over width of a character cell where it is shown. Default 2 (a terminal's cells). */
    cellAspect?: number;
    /** 'shape' (default) and 'tone' as `toAsciiGrid`; 'braille', 'half', 'quad' and 'sextant' as `toBlockGrid`. */
    mode?: 'shape' | 'tone' | BlockMode;
}
/** How light maps onto the ramp for models: about linear in light, as classic 3D ASCII renderers do. */
declare const MODEL_GAMMA = 0.55;
/**
 * The size in pixels a model is drawn at for a grid, and the pixels' height over width: two pixels each way for every part
 * the converter reads of a cell (3 × 5 parts in shape mode, one in tone mode, the dots or blocks of the sub-cell modes).
 */
declare function modelPixelSize(columns: number, rows: number, cellAspect: number, mode?: ModelGridOptions['mode']): [width: number, height: number, pixelAspect: number];
/** Draws the model and converts it to a grid. Pass the last frame's grid as `previous` to keep a spin steady. */
declare function modelToGrid(model: AsciiModel, options?: ModelGridOptions): AsciiGrid;
/** A full turn (or `turn` degrees) of the model as `frames` grids, each steadied by the one before. */
declare function modelToGrids(model: AsciiModel, options?: ModelGridOptions & {
    frames?: number;
    turn?: number;
}): AsciiGrid[];

type ModelShape = 'torus' | 'knot' | 'sphere' | 'cube' | 'icosahedron';
declare const MODEL_SHAPES: readonly ModelShape[];
/** A built-in shape as a model. `detail` scales its tessellation (default 1). */
declare function shapeModel(shape: ModelShape, options?: {
    detail?: number;
}): AsciiModel;

interface ModelSourceOptions extends ModelView, Omit<ModelLook, 'background'> {
    /** The drawing's size in pixels. Default 640 × 640. */
    width?: number;
    height?: number;
    /** Degrees a second it turns about its up axis. Default 20; 0 holds it still. Reduced motion holds it still. */
    spin?: number;
    /** An element whose pointer turns the model. */
    orbit?: HTMLElement | null;
    /** 'drag' turns it while the pointer is held (default); 'hover' leans it toward the pointer. */
    orbitMode?: 'drag' | 'hover';
    /** Behind the model: a CSS hex colour, or null for transparent (default). */
    background?: string | null;
    /** Called after each new drawing. */
    onFrame?: () => void;
}
interface ModelSource {
    /** The drawing. Pass it as a field's `source` with `live: true`. */
    readonly canvas: HTMLCanvasElement;
    /** Whether it draws with WebGL2 (false: the CPU fallback). */
    readonly gpu: boolean;
    update(options: Partial<ModelSourceOptions>): void;
    setModel(model: AsciiModel): void;
    /** Draws now. */
    render(): void;
    destroy(): void;
}
/** A model as a live canvas for a field: drawn on the GPU, turning, following the pointer. */
declare function modelSource(initial: AsciiModel, initialOptions?: ModelSourceOptions): ModelSource;

export { type AsciiModel, type LoadModelOptions, MODEL_GAMMA, MODEL_SHAPES, type ModelFormat, type ModelGridOptions, type ModelGroup, type ModelLook, type ModelMaterial, type ModelRenderOptions, type ModelShape, type ModelSource, type ModelSourceOptions, type ModelTexture, type ModelView, type ParseModelOptions, type RenderedModel, decodeModelTextures, loadModel, modelFormat, modelFrames, modelPixelSize, modelSource, modelToGrid, modelToGrids, parseModel, renderModel, shapeModel, withNormals };
