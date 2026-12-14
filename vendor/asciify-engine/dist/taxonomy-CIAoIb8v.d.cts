import { C as CHARACTER_SETS } from './characters-BnlFrZyS.cjs';

/**
 * Engine v5 Unified Taxonomy — one canonical source of truth for Character Sets,
 * Visual Styles & Dither Engines, Hovers & Tap Physics, Palettes, and Backgrounds.
 */
declare const CHARSET_GROUPS: Readonly<{
    classic: readonly ["standard", "asciify", "detailed", "minimal", "bourke", "terminal", "letters"];
    blocks: readonly ["blocks", "braille", "bars", "quadrants"];
    geometric: readonly ["dots", "geometric", "circuit", "technical", "math", "stars"];
    scripts: readonly ["kanji", "katakana", "matrix", "numbers", "binary"];
}>;
type CharsetGroupName = keyof typeof CHARSET_GROUPS;
/** Canonical character-set registry (aliases `CHARACTER_SETS` with grouped discovery). */
declare const CHARSETS: typeof CHARACTER_SETS;
declare const STYLE_GROUPS: Readonly<{
    glyphs: readonly ["ascii", "blocks", "braille", "lines", "cross", "diagonal", "diamond", "inlay"];
    dither: readonly ["atkinson", "floyd-steinberg", "bayer2", "bayer4", "bayer8", "bayer16", "blue-noise", "riemersma", "stucki", "sierra", "sierra-lite", "burkes", "jarvis", "halftone", "tick", "noise", "radial", "vertical-lines", "diagonal-lines"];
    print: readonly ["stipple", "engraving", "crosshatch", "woodblock", "risograph", "pointillism", "cmyk"];
    mosaic: readonly ["pixel", "mosaic", "hex", "led", "voxel", "lego", "disco"];
}>;
type StyleGroupName = keyof typeof STYLE_GROUPS;
type StyleId = (typeof STYLE_GROUPS)[StyleGroupName][number];
declare const STYLES: readonly StyleId[];
declare const HOVER_GROUPS: Readonly<{
    ink: readonly ["trail", "lantern", "dissolve", "contour", "etch", "bleed"];
    physics: readonly ["fluid", "water", "ripple", "gravity", "vortex", "elastic", "scatter", "magnetic", "repel", "silk", "smudge"];
    optics: readonly ["loupe", "lens", "reveal", "tilt", "haze"];
}>;
type HoverGroupName = keyof typeof HOVER_GROUPS;
type UnifiedHoverId = (typeof HOVER_GROUPS)[HoverGroupName][number];
declare const HOVERS: readonly UnifiedHoverId[];
declare const BACKGROUND_GROUPS: Readonly<{
    shaders: readonly ["shaderArcs", "shaderThermal", "shaderPrism", "shaderRibbon", "shaderTopo", "shaderZine", "shaderGrain"];
    atmospheric: readonly ["halo", "swell", "drift", "caustics", "contour", "mesh", "constellation", "cascade"];
    editorial: readonly ["topographic", "ribbon", "zine", "interference", "wordField"];
    simulation: readonly ["fluid", "ripple", "estuary", "capillary", "shockwave"];
}>;
type BackgroundGroupName = keyof typeof BACKGROUND_GROUPS;
type CuratedBackgroundId = (typeof BACKGROUND_GROUPS)[BackgroundGroupName][number];
declare const PALETTE_GROUPS: Readonly<{
    editorial: Readonly<{
        paper: readonly ["#fbfbfa", "#e6e4de", "#9c9990", "#44423d", "#111110"];
        obsidian: readonly ["#0b0b0a", "#1d1d1b", "#575752", "#b8b8b0", "#f4f3ef"];
        gelatin: readonly ["#0b0b0d", "#2b2d34", "#727684", "#c5c9d4", "#f6f7fa"];
        cyanotype: readonly ["#061124", "#10346e", "#2d76d6", "#8ec7fa", "#f0f7ff"];
        risograph: readonly ["#140907", "#7a190e", "#e8481e", "#f5ac6e", "#fcf3e8"];
        vermilion: readonly ["#120908", "#6b1912", "#d9381e", "#f48c6b", "#fff4ef"];
        amber: readonly ["#110c06", "#5e3c0e", "#c97b18", "#f2bd5c", "#fff7e6"];
        sepia: readonly ["#17120d", "#4d3c2c", "#8c7258", "#cbb49a", "#f7efe4"];
    }>;
    graphic: Readonly<{
        asciify: readonly ["#0b0b0a", "#2b2166", "#5b4bd1", "#9d8cff", "#f4f3ff"];
        solar: readonly ["#0b090a", "#4c1dff", "#ff4f17", "#ffcb2e", "#fff8e6"];
        acid: readonly ["#07080a", "#1638f5", "#f02997", "#1ed760", "#f4f7ec"];
        cobalt: readonly ["#040a18", "#0d2b6b", "#1c56c4", "#69abff", "#eef6ff"];
        phosphor: readonly ["#040906", "#0b381e", "#17a354", "#69ff9f", "#e8fff0"];
        cyberpunk: readonly ["#090612", "#3d1066", "#d62898", "#00e5ff", "#f5fbff"];
        pastel: readonly ["#f7f4f9", "#dcd1eb", "#b7c7f0", "#a9dfd3", "#363342"];
    }>;
    editor: Readonly<{
        nord: readonly ["#2e3440", "#3b4252", "#5e81ac", "#88c0d0", "#eceff4"];
        dracula: readonly ["#282a36", "#44475a", "#6272a4", "#bd93f9", "#f8f8f2"];
        catppuccin: readonly ["#1e1e2e", "#313244", "#89b4fa", "#cba6f7", "#cdd6f4"];
        monokai: readonly ["#272822", "#49483e", "#a6e22e", "#f92672", "#f8f8f2"];
        gruvbox: readonly ["#282828", "#504945", "#d79921", "#fe8019", "#ebdbb2"];
        solarized: readonly ["#002b36", "#073642", "#268bd2", "#2aa198", "#fdf6e3"];
    }>;
}>;
type PaletteGroupName = keyof typeof PALETTE_GROUPS;
declare const PALETTES: Readonly<{
    nord: readonly ["#2e3440", "#3b4252", "#5e81ac", "#88c0d0", "#eceff4"];
    dracula: readonly ["#282a36", "#44475a", "#6272a4", "#bd93f9", "#f8f8f2"];
    catppuccin: readonly ["#1e1e2e", "#313244", "#89b4fa", "#cba6f7", "#cdd6f4"];
    monokai: readonly ["#272822", "#49483e", "#a6e22e", "#f92672", "#f8f8f2"];
    gruvbox: readonly ["#282828", "#504945", "#d79921", "#fe8019", "#ebdbb2"];
    solarized: readonly ["#002b36", "#073642", "#268bd2", "#2aa198", "#fdf6e3"];
    asciify: readonly ["#0b0b0a", "#2b2166", "#5b4bd1", "#9d8cff", "#f4f3ff"];
    solar: readonly ["#0b090a", "#4c1dff", "#ff4f17", "#ffcb2e", "#fff8e6"];
    acid: readonly ["#07080a", "#1638f5", "#f02997", "#1ed760", "#f4f7ec"];
    cobalt: readonly ["#040a18", "#0d2b6b", "#1c56c4", "#69abff", "#eef6ff"];
    phosphor: readonly ["#040906", "#0b381e", "#17a354", "#69ff9f", "#e8fff0"];
    cyberpunk: readonly ["#090612", "#3d1066", "#d62898", "#00e5ff", "#f5fbff"];
    pastel: readonly ["#f7f4f9", "#dcd1eb", "#b7c7f0", "#a9dfd3", "#363342"];
    paper: readonly ["#fbfbfa", "#e6e4de", "#9c9990", "#44423d", "#111110"];
    obsidian: readonly ["#0b0b0a", "#1d1d1b", "#575752", "#b8b8b0", "#f4f3ef"];
    gelatin: readonly ["#0b0b0d", "#2b2d34", "#727684", "#c5c9d4", "#f6f7fa"];
    cyanotype: readonly ["#061124", "#10346e", "#2d76d6", "#8ec7fa", "#f0f7ff"];
    risograph: readonly ["#140907", "#7a190e", "#e8481e", "#f5ac6e", "#fcf3e8"];
    vermilion: readonly ["#120908", "#6b1912", "#d9381e", "#f48c6b", "#fff4ef"];
    amber: readonly ["#110c06", "#5e3c0e", "#c97b18", "#f2bd5c", "#fff7e6"];
    sepia: readonly ["#17120d", "#4d3c2c", "#8c7258", "#cbb49a", "#f7efe4"];
}>;
type UnifiedPaletteName = keyof typeof PALETTES;

export { BACKGROUND_GROUPS as B, CHARSETS as C, HOVERS as H, PALETTES as P, STYLES as S, type UnifiedHoverId as U, type BackgroundGroupName as a, CHARSET_GROUPS as b, type CharsetGroupName as c, type CuratedBackgroundId as d, HOVER_GROUPS as e, type HoverGroupName as f, PALETTE_GROUPS as g, type PaletteGroupName as h, STYLE_GROUPS as i, type StyleGroupName as j, type StyleId as k, type UnifiedPaletteName as l };
