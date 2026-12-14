/** The line set a box or table is drawn in. `markdown` (tables only) writes a GitHub table; `none` draws no lines. */
type BorderStyle = 'single' | 'rounded' | 'double' | 'heavy' | 'ascii' | 'none';
type Align = 'left' | 'center' | 'right';
interface Lines {
    tl: string;
    tr: string;
    bl: string;
    br: string;
    h: string;
    v: string;
    td: string;
    tu: string;
    tr_: string;
    tl_: string;
    x: string;
}
declare const BORDERS: Record<Exclude<BorderStyle, 'none'>, Lines>;
interface BoxOptions {
    /** Default `rounded`. */
    border?: BorderStyle;
    /** Spaces inside the border: one number for both, or `[vertical, horizontal]`. Default `[0, 1]`. */
    padding?: number | [number, number];
    /** A title set into the top border. */
    title?: string;
    /** Where the title sits. Default `left`. */
    titleAlign?: Align;
    /** How the lines inside line up. Default `left`. */
    align?: Align;
    /** Columns inside the border: text is wrapped to it. Default: the widest line. */
    width?: number;
}
/** Text in a box whose edges line up whatever it holds: CJK, emoji and accents are measured by the columns they take. */
declare function box(content: string | readonly string[], options?: BoxOptions): string;
interface TableOptions {
    /** The first row is a header, set off by a rule. Default true. */
    header?: boolean;
    /** Default `single`; `markdown` writes a GitHub table. */
    border?: BorderStyle | 'markdown';
    /** One alignment for every column, or one a column. Default: numbers right, the rest left. */
    align?: Align | readonly Align[];
    /** Spaces either side of each cell. Default 1. */
    padding?: number;
    /** Rules between body rows too. Default false. */
    rules?: boolean;
    /** A column wider than this many columns wraps. Default none. */
    maxColumnWidth?: number;
}
type Cell = string | number | boolean | null | undefined;
/** Rows as a table whose columns line up whatever they hold: wide and combining characters measured by columns. */
declare function table(rows: readonly (readonly Cell[])[], options?: TableOptions): string;
type TreeInput = string | {
    name: string;
    children?: readonly TreeInput[];
} | readonly string[] | {
    [name: string]: unknown;
};
interface TreeOptions {
    /** `unicode` (├── └──, default) or `ascii` (|-- `--). */
    style?: 'unicode' | 'ascii';
}
/**
 * A tree: `{ name, children }`, a nested object (`{ src: { 'a.ts': null } }`), or a list of paths (`['src/a.ts', 'src/b/c.ts']`).
 */
declare function tree(input: TreeInput, options?: TreeOptions): string;

interface FixResult {
    /** The diagram, lined up. */
    text: string;
    /** How many lines changed. */
    changed: number;
    /** Boxes and tables found. */
    boxes: number;
}
/**
 * Lines up a box-drawing diagram (Unicode or `+--+` ASCII): boxes, nested boxes, side-by-side boxes and tables whose edges
 * wander because of emoji, CJK characters or miscounted spaces. Text and everything outside the boxes are kept.
 */
declare function fixDiagram(text: string): FixResult;

/** The user-perceived characters of a line: an emoji with its modifiers and joiners, a letter with its accents, a flag. */
declare function graphemes(text: string): string[];
/** Columns one grapheme takes in a terminal or a monospace font: 0, 1 or 2. */
declare function graphemeWidth(grapheme: string): 0 | 1 | 2;
/** Columns a line of text takes; for several lines, the widest. */
declare function textWidth(text: string): number;
/** `text` padded with spaces to `width` columns: on the right, the left, or both. Wider text is returned as it is. */
declare function padTo(text: string, width: number, align?: 'left' | 'right' | 'center'): string;
/** Words wrapped to `width` columns (a word longer than a line is broken). */
declare function wrap(text: string, width: number): string[];

export { type Align, BORDERS, type BorderStyle, type BoxOptions, type FixResult, type TableOptions, type TreeInput, type TreeOptions, box, fixDiagram, graphemeWidth, graphemes, padTo, table, textWidth, tree, wrap };
