import { a as AsciiGrid } from './grid-BdX-9CFY.cjs';

/**
 * Flicker-free, accessible terminal animation runtime.
 *
 * Uses DEC Mode 2026 synchronized output and line-level diffing so frames never tear or flash,
 * and falls back cleanly to a single still frame (or accessible summary) in non-TTY pipes,
 * CI environments, dumb terminals, and reduced-motion setups.
 */
interface TerminalWritable {
    write(chunk: string): boolean | void;
    isTTY?: boolean;
    columns?: number;
    rows?: number;
}
interface TerminalEnv {
    NO_COLOR?: string;
    FORCE_COLOR?: string;
    TERM?: string;
    CI?: string;
    REDUCE_MOTION?: string;
    PREFERS_REDUCED_MOTION?: string;
    [key: string]: string | undefined;
}
interface TerminalFrameContext {
    /** Zero-based frame index. */
    frame: number;
    /** Elapsed playback time in milliseconds. */
    elapsedMs: number;
    /** Current terminal width in columns. */
    columns: number;
    /** Current terminal height in rows. */
    rows: number;
}
type TerminalFrameSource = readonly string[] | ((ctx: TerminalFrameContext) => string | readonly string[] | null | undefined);
interface TerminalAnimationOptions {
    /** Static array of frames, or a generator returning the next frame string / lines (return null to end). */
    frames: TerminalFrameSource;
    /** Target frames per second. Default: 12. */
    fps?: number;
    /** Number of loops, or true to loop indefinitely. Default: true for generators, false for finite arrays. */
    loop?: boolean | number;
    /** Target stream. Default: process.stdout when available. */
    stream?: TerminalWritable;
    /** Environment variables for TTY / reduced-motion detection. Default: process.env when available. */
    env?: TerminalEnv;
    /** Render in the alternate screen buffer instead of inline in scrollback. Default: false (inline). */
    fullscreen?: boolean;
    /** Override reduced-motion detection (true forces a single still frame). */
    reducedMotion?: boolean;
    /** Plain-text accessible fallback printed when reduced-motion or non-TTY mode is active. */
    accessibleText?: string;
    /** Strip ANSI escape sequences when NO_COLOR or dumb terminal is active. Default: true. */
    stripAnsiWhenPlain?: boolean;
    /** Keep the final rendered frame on screen when stopping in inline mode. Default: true. */
    keepFinalFrame?: boolean;
}
interface TerminalAnimationHandle {
    /** Start playback (safe to call once; resolves when animation finishes or stops). */
    start(): Promise<void>;
    /** Render one specific frame synchronously. */
    step(frameIndex?: number): void;
    /** Pause frame advancement without closing the terminal state. */
    pause(): void;
    /** Resume frame advancement. */
    resume(): void;
    /** Stop playback, restore cursor / screen state, and resolve `done`. */
    stop(): void;
    /** Whether playback is currently paused. */
    readonly paused: boolean;
    /** Whether the animation has stopped. */
    readonly stopped: boolean;
    /** Resolves when the animation finishes or is stopped. */
    readonly done: Promise<void>;
}
/** Strip ANSI CSI/OSC escape sequences to plain readable text. */
declare function stripAnsi(text: string): string;
/** Determine whether the target environment prefers a single still frame over live terminal animation. */
declare function prefersReducedTerminalMotion(stream?: Pick<TerminalWritable, 'isTTY'>, env?: TerminalEnv): boolean;
/** Whether ANSI color/style codes should be stripped for this environment. */
declare function prefersPlainTerminalText(stream?: Pick<TerminalWritable, 'isTTY'>, env?: TerminalEnv): boolean;
/**
 * Compute a flicker-free DEC-2026 synchronized ANSI update from `previous` lines to `next` lines.
 * In inline mode, moves the cursor back up to row 0 and rewrites only the lines that changed.
 */
declare function diffTerminalFrames(previous: readonly string[] | null, next: readonly string[], fullscreen?: boolean): string;
/**
 * Create a flicker-free, accessible terminal animation controller.
 */
declare function createTerminalAnimation(options: TerminalAnimationOptions): TerminalAnimationHandle;

/**
 * Asciinema v2 (.cast) parser and zero-dependency VT100/ANSI screen emulator.
 *
 * Replays recorded terminal sessions into timed cell grids (`TerminalFrame[]`)
 * that can be exported to animated SVG, animated GIF/APNG via `AsciiGrid`, or plain text.
 */

interface AsciicastHeader {
    version: 2;
    width: number;
    height: number;
    timestamp?: number;
    duration?: number;
    idle_time_limit?: number;
    title?: string;
    env?: Record<string, string>;
    theme?: {
        fg?: string;
        bg?: string;
        palette?: string;
    };
}
interface AsciicastEvent {
    time: number;
    type: 'o' | 'i' | 'r' | 'm';
    data: string;
}
interface Asciicast {
    header: AsciicastHeader;
    events: AsciicastEvent[];
}
interface TerminalCell {
    char: string;
    fg: string | null;
    bg: string | null;
    bold: boolean;
    dim: boolean;
    italic: boolean;
    underline: boolean;
    inverse: boolean;
}
interface TerminalFrame {
    /** Frame timestamp in milliseconds from start of playback. */
    timeMs: number;
    /** Display duration in milliseconds. */
    durationMs: number;
    cols: number;
    rows: number;
    /** Row-major array of rows, each row containing `cols` cells. */
    cells: TerminalCell[][];
}
interface TerminalTheme {
    name: string;
    background: string;
    foreground: string;
    cursor: string;
    /** Standard 16 ANSI colors (0-7 normal, 8-15 bright). */
    palette: readonly string[];
}
declare const TERMINAL_THEMES: Record<string, TerminalTheme>;
interface ReplayAsciicastOptions {
    /** Playback speed multiplier (e.g. 2 = 2× faster). Default: 1. */
    speed?: number;
    /** Cap pauses between events at this many seconds. Default: header.idle_time_limit or 2.5. */
    maxIdle?: number;
    /** Minimum gap between emitted frames in ms (coalesces rapid writes). Default: 40 (~25 fps). */
    minFrameMs?: number;
    /** Hold time for the final frame in ms. Default: 1200. */
    endHoldMs?: number;
    /** Theme used to resolve standard 16 ANSI colors. Default: dark. */
    theme?: TerminalTheme | keyof typeof TERMINAL_THEMES;
    /** Override terminal width. */
    cols?: number;
    /** Override terminal height. */
    rows?: number;
}
/** Parse an asciinema v2 NDJSON recording (.cast). */
declare function parseAsciicast(input: string): Asciicast;
/** Resolve an xterm 256-color index to a hex color string. */
declare function ansi256ToHex(index: number, palette: readonly string[]): string;
declare function hexToRgbTuple(hex: string): [number, number, number];
declare function resolveTerminalTheme(theme?: TerminalTheme | keyof typeof TERMINAL_THEMES): TerminalTheme;
/**
 * Replay an asciinema v2 recording into deduplicated, timed `TerminalFrame[]`.
 */
declare function replayAsciicast(input: string | Asciicast, options?: ReplayAsciicastOptions): TerminalFrame[];
/** Convert plain/ANSI string frames into `TerminalFrame[]` for animated SVG or GIF export. */
declare function textFramesToTerminalFrames(frames: readonly string[], options?: {
    fps?: number;
    cols?: number;
    rows?: number;
    theme?: TerminalTheme | keyof typeof TERMINAL_THEMES;
}): TerminalFrame[];
/** Extract plain text lines from a `TerminalFrame`. */
declare function terminalFrameToText(frame: TerminalFrame): string;
/** Convert a `TerminalFrame` to an engine `AsciiGrid` for PNG/APNG/GIF/MP4 rasterization. */
declare function terminalFrameToAsciiGrid(frame: TerminalFrame, theme?: TerminalTheme | keyof typeof TERMINAL_THEMES): AsciiGrid;

/**
 * Self-contained, zero-JavaScript CSS-animated SVG exporter for terminal frames
 * and asciinema v2 (.cast) recordings. Works in GitHub READMEs, docs and browsers.
 */

interface AnimatedSvgOptions {
    /** Color theme for background, foreground and 16-color ANSI palette. Default: 'dark'. */
    theme?: TerminalTheme | keyof typeof TERMINAL_THEMES;
    /** Font size in px. Default: 14. */
    fontSize?: number;
    /** Line height multiplier. Default: 1.35. */
    lineHeight?: number;
    /** Font family stack. */
    fontFamily?: string;
    /** Outer padding inside the terminal body in px. Default: 18. */
    padding?: number;
    /** Draw minimal terminal window chrome (traffic-light dots + title bar). Default: true. */
    window?: boolean;
    /** Optional title shown in the window header. */
    title?: string;
    /** Corner radius in px. Default: 10. */
    borderRadius?: number;
    /** Loop animation forever. Default: true. */
    loop?: boolean;
}
/**
 * Render an array of timed `TerminalFrame[]` into a standalone CSS-animated SVG string.
 */
declare function framesToAnimatedSvg(frames: readonly TerminalFrame[], options?: AnimatedSvgOptions): string;
/**
 * Convert an asciinema v2 (.cast) recording directly to a standalone CSS-animated SVG.
 */
declare function asciicastToSvg(input: string | Asciicast, options?: ReplayAsciicastOptions & AnimatedSvgOptions): string;

export { type AnimatedSvgOptions, type Asciicast, type AsciicastEvent, type AsciicastHeader, type ReplayAsciicastOptions, TERMINAL_THEMES, type TerminalAnimationHandle, type TerminalAnimationOptions, type TerminalCell, type TerminalEnv, type TerminalFrame, type TerminalFrameContext, type TerminalFrameSource, type TerminalTheme, type TerminalWritable, ansi256ToHex, asciicastToSvg, createTerminalAnimation, diffTerminalFrames, framesToAnimatedSvg, hexToRgbTuple, parseAsciicast, prefersPlainTerminalText, prefersReducedTerminalMotion, replayAsciicast, resolveTerminalTheme, stripAnsi, terminalFrameToAsciiGrid, terminalFrameToText, textFramesToTerminalFrames };
