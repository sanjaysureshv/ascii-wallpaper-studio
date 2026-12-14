import { a as AsciiGrid } from './grid-BdX-9CFY.cjs';

/**
 * `asciify-engine/live`: per-cell live-coding engine for generative character art.
 *
 * Write one `main(coord, ctx)` function returning a character (or `{ char, color, background }`),
 * evaluate headlessly in Node/workers or mount live onto a canvas with pointer tracking,
 * hot-swap updates, and plain-text / ANSI / AsciiGrid export.
 */

interface CellCoord {
    /** Column index (0 .. cols - 1). */
    x: number;
    /** Row index (0 .. rows - 1). */
    y: number;
    /** Flat index (y * cols + x). */
    index: number;
    /** Normalized horizontal coordinate (0 .. 1). */
    u: number;
    /** Normalized vertical coordinate (0 .. 1). */
    v: number;
}
interface CellPointer {
    /** Column coordinate of pointer (-1 when outside). */
    x: number;
    /** Row coordinate of pointer (-1 when outside). */
    y: number;
    /** Whether a primary button / touch is currently pressed. */
    pressed: boolean;
}
interface CellContext {
    cols: number;
    rows: number;
    /** Elapsed time in seconds. */
    time: number;
    /** Integer frame index. */
    frame: number;
    /** Target frames per second. */
    fps: number;
    pointer: CellPointer;
}
interface StyledCell {
    char: string;
    color?: string;
    background?: string;
}
type CellOutput = string | StyledCell | null | undefined;
type CellMain = (coord: CellCoord, ctx: CellContext) => CellOutput;
interface LiveFrame {
    cols: number;
    rows: number;
    lines: string[];
    chars: string[];
    colors: (string | null)[];
    backgrounds: (string | null)[];
}
interface MountCellProgramOptions {
    /** Cell size in CSS pixels (height). Width defaults to cellSize * 0.6. Default: 14. */
    cellSize?: number;
    /** Explicit column count (overrides auto-fit to canvas width). */
    cols?: number;
    /** Explicit row count (overrides auto-fit to canvas height). */
    rows?: number;
    /** Target frames per second. Default: 30. */
    fps?: number;
    /** Default text color when a cell does not return one. Default: '#e8e6df'. */
    color?: string;
    /** Default canvas background color. Default: '#0c0d10'. */
    background?: string;
    /** Font family. */
    fontFamily?: string;
    /** Pause automatically under prefers-reduced-motion. Default: true. */
    respectReducedMotion?: boolean;
    /** Called if the user's program throws during evaluation. */
    onError?: (error: unknown) => void;
}
interface LiveProgramHandle {
    play(): void;
    pause(): void;
    step(dtSeconds?: number): LiveFrame;
    /** Hot-swap the per-cell function without resetting time or canvas state. */
    setProgram(main: CellMain): void;
    /** Update rendering options live. */
    update(options: Partial<MountCellProgramOptions>): void;
    /** Evaluate and return the current frame snapshot. */
    snapshot(): LiveFrame;
    readonly paused: boolean;
    destroy(): void;
}
/**
 * Evaluate a per-cell `main(coord, ctx)` program once into a `LiveFrame`.
 * Pure and deterministic: works in browsers, workers, and Node.
 */
declare function evaluateCellFrame(main: CellMain, cols: number, rows: number, state?: Partial<Pick<CellContext, 'time' | 'frame' | 'fps' | 'pointer'>>): LiveFrame;
/** Format a `LiveFrame` as plain multi-line text. */
declare function liveFrameToText(frame: LiveFrame): string;
/** Format a `LiveFrame` with 24-bit ANSI truecolor escape codes for terminal playback. */
declare function liveFrameToAnsi(frame: LiveFrame, defaultColor?: string): string;
/** Convert a `LiveFrame` to an engine `AsciiGrid` for PNG/GIF/SVG/HTML export. */
declare function liveFrameToAsciiGrid(frame: LiveFrame, defaultColor?: string, defaultBackground?: string): AsciiGrid;
/**
 * Mount a per-cell live-coding program onto an HTMLCanvasElement.
 */
declare function mountCellProgram(canvas: HTMLCanvasElement, initialMain: CellMain, initialOptions?: MountCellProgramOptions): LiveProgramHandle;
interface LivePreset {
    id: string;
    title: string;
    description: string;
    code: string;
    main: CellMain;
}
/** Built-in starter programs for live-coding per-cell character art. */
declare const LIVE_PRESETS: readonly LivePreset[];

export { type CellContext, type CellCoord, type CellMain, type CellOutput, type CellPointer, LIVE_PRESETS, type LiveFrame, type LivePreset, type LiveProgramHandle, type MountCellProgramOptions, type StyledCell, evaluateCellFrame, liveFrameToAnsi, liveFrameToAsciiGrid, liveFrameToText, mountCellProgram };
