import { D as DitherPatternKind } from './dither-pattern-twALm1CB.cjs';

/**
 * Pure, runtime-agnostic Model Context Protocol (MCP) server core for asciify-engine.
 * Runs identically in Node.js (`npx -y asciify-engine mcp` over stdio) and edge runtimes
 * (`https://asciify.org/mcp` Streamable HTTP on Cloudflare Workers), with zero external dependencies.
 */
declare const MCP_PROTOCOLS: readonly ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
declare const MCP_FINISHES: readonly ["plain", "ascii", "hybrid", "grain", "gradient", "bayer", "halftone"];
declare const MCP_CURSORS: readonly ["trail", "fluid", "lantern", "gravity", "ripple", "scatter"];
declare const MCP_DITHER_PATTERNS: readonly DitherPatternKind[];
declare const MCP_DITHER_ENGINES: readonly ["floyd-steinberg", "atkinson", "jarvis", "stucki", "burkes", "sierra", "sierra-two-row", "sierra-lite", "riemersma", "blue-noise", "bayer2", "bayer4", "bayer8", "bayer16", "halftone", "clustered-dot", "white-noise", "threshold", "crosshatch"];
declare const MCP_BANNER_FONTS: readonly ["Standard", "Slant", "Small", "Big", "Banner", "Block", "Bubble", "Digital", "Doom", "Lean", "Mini", "Script", "Shadow", "Speed", "Star Wars", "Stop", "Straight", "Thin", "3-D", "Univers", "Wavy", "ANSI Shadow", "Colossal", "Banner3", "Isometric1", "Ghost", "Graffiti", "Larry 3D", "Ogre", "Bloody", "Cyberlarge"];
interface McpBackgroundEntry {
    id: string;
    exportName: string;
    name: string;
    group: 'shaders' | 'editorial' | 'organic' | 'ambient' | 'geometric' | 'tech';
    defaultFinish: (typeof MCP_FINISHES)[number];
    defaultPalette?: string;
    defaultCursor: (typeof MCP_CURSORS)[number];
    summary: string;
}
declare const MCP_BACKGROUNDS: readonly McpBackgroundEntry[];
interface McpComponentEntry {
    id: string;
    exportName: string;
    entry: string;
    title: string;
    category: 'Reveals' | 'Media' | 'Shaders' | 'Typography' | 'AI Surfaces';
    summary: string;
    keyOptions: string[];
}
declare const MCP_COMPONENTS: readonly McpComponentEntry[];
interface McpRecipe {
    id: string;
    title: string;
    tags: readonly string[];
    summary: string;
    notes: readonly string[];
    code: string;
}
declare const MCP_RECIPES: readonly McpRecipe[];
interface McpPromptDef {
    name: string;
    title: string;
    description: string;
    arguments: readonly {
        name: string;
        description: string;
        required?: boolean;
    }[];
}
declare const MCP_PROMPTS: readonly McpPromptDef[];
declare const MCP_ONE_PROMPT_SETUP = "Connect the Asciify MCP server to my workspace: add the hosted Streamable HTTP endpoint https://asciify.org/mcp (or local stdio command `npx -y asciify-engine mcp` when you also need local image, GIF, video, 3D, or FIGlet conversion), then install the Asciify skill with `npx skills add ayangabryl/asciify-engine`. Verify the setup by calling `asciify_catalog`.";
type Json = Record<string, unknown>;
interface McpTextContent {
    type: 'text';
    text: string;
}
interface McpImageContent {
    type: 'image';
    data: string;
    mimeType: string;
}
interface McpToolResult {
    content: (McpTextContent | McpImageContent)[];
    isError?: boolean;
}
interface McpToolAnnotations {
    title?: string;
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
}
interface McpToolDef {
    name: string;
    title: string;
    description: string;
    inputSchema: Json;
    annotations?: McpToolAnnotations;
}
interface McpDocsProvider {
    listTopics(): Promise<string[]>;
    readTopic(topic: string): Promise<string | null>;
}
declare const CORE_MCP_TOOLS: readonly McpToolDef[];
declare function findRecipe(id?: string, goal?: string): McpRecipe | null;
declare function generateBackgroundCode(input: Json): {
    ok: true;
    text: string;
} | {
    ok: false;
    error: string;
};
interface CreateMcpHandlerOptions {
    version: string;
    mode: 'stdio' | 'http';
    docs: McpDocsProvider;
    extraTools?: readonly McpToolDef[];
    onExtraToolCall?: (name: string, input: Json) => Promise<McpToolResult | null>;
}
declare function createMcpHandler(options: CreateMcpHandlerOptions): {
    tools: McpToolDef[];
    handleRequest: (message: Json) => Promise<Json | null>;
    listResources: () => Promise<{
        uri: string;
        name: string;
        title: string;
        description: string;
        mimeType: string;
    }[]>;
    readResource: (uri: string) => Promise<{
        contents: {
            uri: string;
            mimeType: string;
            text: string;
        }[];
    }>;
    catalogPayload: (section?: string, query?: string) => {
        finishes: readonly ["plain", "ascii", "hybrid", "grain", "gradient", "bayer", "halftone"];
        cursors: readonly ["trail", "fluid", "lantern", "gravity", "ripple", "scatter"];
        backgrounds: McpBackgroundEntry[];
        components?: undefined;
        palettes?: undefined;
        charsets?: undefined;
        supportedAcross?: undefined;
        svgPatterns?: undefined;
        imageEngines?: undefined;
        recipes?: undefined;
        version?: undefined;
        endpoint?: undefined;
        onePromptSetup?: undefined;
        counts?: undefined;
        shaderPalettes?: undefined;
    } | {
        components: McpComponentEntry[];
        finishes?: undefined;
        cursors?: undefined;
        backgrounds?: undefined;
        palettes?: undefined;
        charsets?: undefined;
        supportedAcross?: undefined;
        svgPatterns?: undefined;
        imageEngines?: undefined;
        recipes?: undefined;
        version?: undefined;
        endpoint?: undefined;
        onePromptSetup?: undefined;
        counts?: undefined;
        shaderPalettes?: undefined;
    } | {
        palettes: {
            [k: string]: readonly ["#1a1a1c", "#4d44c4", "#6aa0b0", "#5d851e", "#d2f5ea"] | readonly ["#1a1a1c", "#357a1c", "#e63c28", "#5e6cff", "#8cf2f6"] | readonly ["#1a1a1c", "#c9431e", "#269a57", "#2596f3", "#dcf6ff"] | readonly ["#080710", "#4321c8", "#ff2a85", "#1ed760", "#f7ff6b"] | readonly ["#120711", "#991862", "#ff3b30", "#ff9f1c", "#fff4d6"] | readonly ["#050a14", "#16347a", "#00d4ff", "#cdf564", "#f0fff4"] | readonly ["#0d0816", "#5e35b1", "#ff5ea8", "#ff9966", "#ffefc4"] | readonly ["#07080a", "#1638f5", "#f02997", "#1ed760", "#f4f7ec"] | readonly ["#0b090a", "#4c1dff", "#ff4f17", "#ffcb2e", "#fff8e6"] | readonly ["#0c1630", "#2563eb", "#8b5cf6", "#c4b5fd", "#e0f2fe"] | readonly ["#1c0c07", "#c2410c", "#f97316", "#fbbf24", "#fff7ed"] | readonly ["#071326", "#0369a1", "#38bdf8", "#93c5fd", "#f0f9ff"] | readonly ["#061124", "#10346e", "#2d76d6", "#8ec7fa", "#f0f7ff"] | readonly ["#140907", "#7a190e", "#e8481e", "#f5ac6e", "#fcf3e8"] | readonly ["#040906", "#0b381e", "#17a354", "#69ff9f", "#e8fff0"] | readonly ["#f4f1ea", "#d6cfc2", "#8f887b", "#383530", "#121110"] | readonly ["#0a0b0f", "#0529b2", "#5b92fd", "#e89906", "#fefcfd"] | readonly ["#0a0b0f", "#4d20c1", "#ae3b11", "#fc9e0b", "#f6fefe"] | readonly ["#0a0b0f", "#104d81", "#2f9ffa", "#fa950e", "#e9fdfe"] | readonly ["#f5f2eb", "#8f90fe", "#1c25c2", "#c34808", "#121217"];
        };
        finishes?: undefined;
        cursors?: undefined;
        backgrounds?: undefined;
        components?: undefined;
        charsets?: undefined;
        supportedAcross?: undefined;
        svgPatterns?: undefined;
        imageEngines?: undefined;
        recipes?: undefined;
        version?: undefined;
        endpoint?: undefined;
        onePromptSetup?: undefined;
        counts?: undefined;
        shaderPalettes?: undefined;
    } | {
        charsets: {
            [k: string]: {
                label: "Classic ASCII" | "Asciify" | "Minimal" | "Detailed" | "Letters" | "Technical" | "Tonal blocks" | "Braille" | "Fish" | "Kanji (Japanese)" | "Bars" | "Quadrants" | "Katakana (half-width)" | "Matrix" | "Dots" | "Geometric" | "Math" | "Stars" | "Circuit" | "Numbers" | "Binary" | "70 levels (Paul Bourke)" | "Terminal";
                chars: " .:-=+*#%@" | " .:-=+YCIFSA#@" | " .:+" | " .,:;-~=+*xX#%@" | " .liLTYCFSAWM" | " ._:;+/>=][{}*$#@" | " ░▒▓█" | " ⠁⠃⠇⡇⣇⣧⣷⣿" | " .'-,:;txoSX%#8@" | " 一二人小大中日本目田長間語書曜驚霧" | " ▁▂▃▄▅▆▇█" | " ▗▚▙█" | " ･ｰﾆﾉﾝｲｼﾘｱﾜﾂﾊｻﾈﾙﾎ" | " ･ｰ:1ﾆﾉ7ｲｼﾘ2ｱﾂ5ﾊｻ9ﾈ0ﾎ" | " ·∙•○◎◉●" | " ·◦▫△◇○□◎▪▲◆◉●■" | " ·∶∴÷×≈∞∫±≠≡∑∈⊕∀∇∏" | " ·⋆✧☆✦✶★✷✸✹✺" | " ╶┈╌─│═┼╪╫╋╬" | " 7132456980" | " 01" | " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$" | " .-=o#@";
            };
        };
        finishes?: undefined;
        cursors?: undefined;
        backgrounds?: undefined;
        components?: undefined;
        palettes?: undefined;
        supportedAcross?: undefined;
        svgPatterns?: undefined;
        imageEngines?: undefined;
        recipes?: undefined;
        version?: undefined;
        endpoint?: undefined;
        onePromptSetup?: undefined;
        counts?: undefined;
        shaderPalettes?: undefined;
    } | {
        finishes: {
            plain: string;
            ascii: string;
            hybrid: string;
            grain: string;
            gradient: string;
            bayer: string;
            halftone: string;
        };
        supportedAcross: string;
        cursors?: undefined;
        backgrounds?: undefined;
        components?: undefined;
        palettes?: undefined;
        charsets?: undefined;
        svgPatterns?: undefined;
        imageEngines?: undefined;
        recipes?: undefined;
        version?: undefined;
        endpoint?: undefined;
        onePromptSetup?: undefined;
        counts?: undefined;
        shaderPalettes?: undefined;
    } | {
        svgPatterns: readonly DitherPatternKind[];
        imageEngines: readonly ["floyd-steinberg", "atkinson", "jarvis", "stucki", "burkes", "sierra", "sierra-two-row", "sierra-lite", "riemersma", "blue-noise", "bayer2", "bayer4", "bayer8", "bayer16", "halftone", "clustered-dot", "white-noise", "threshold", "crosshatch"];
        finishes?: undefined;
        cursors?: undefined;
        backgrounds?: undefined;
        components?: undefined;
        palettes?: undefined;
        charsets?: undefined;
        supportedAcross?: undefined;
        recipes?: undefined;
        version?: undefined;
        endpoint?: undefined;
        onePromptSetup?: undefined;
        counts?: undefined;
        shaderPalettes?: undefined;
    } | {
        recipes: {
            id: string;
            title: string;
            tags: readonly string[];
            summary: string;
        }[];
        finishes?: undefined;
        cursors?: undefined;
        backgrounds?: undefined;
        components?: undefined;
        palettes?: undefined;
        charsets?: undefined;
        supportedAcross?: undefined;
        svgPatterns?: undefined;
        imageEngines?: undefined;
        version?: undefined;
        endpoint?: undefined;
        onePromptSetup?: undefined;
        counts?: undefined;
        shaderPalettes?: undefined;
    } | {
        version: string;
        endpoint: string;
        onePromptSetup: string;
        counts: {
            backgrounds: number;
            finishes: 7;
            shaderPalettes: number;
            charsets: number;
            components: number;
            ditherEngines: 19;
            recipes: number;
        };
        finishes: readonly ["plain", "ascii", "hybrid", "grain", "gradient", "bayer", "halftone"];
        cursors: readonly ["trail", "fluid", "lantern", "gravity", "ripple", "scatter"];
        shaderPalettes: string[];
        charsets: string[];
        backgrounds: {
            id: string;
            name: string;
            group: "geometric" | "organic" | "shaders" | "editorial" | "ambient" | "tech";
            defaultFinish: "grain" | "ascii" | "bayer" | "plain" | "hybrid" | "gradient" | "halftone";
        }[];
        components: {
            id: string;
            exportName: string;
            title: string;
            category: "Reveals" | "Media" | "Shaders" | "Typography" | "AI Surfaces";
        }[];
        recipes: {
            id: string;
            title: string;
        }[];
        palettes?: undefined;
        supportedAcross?: undefined;
        svgPatterns?: undefined;
        imageEngines?: undefined;
    };
};

export { CORE_MCP_TOOLS, type CreateMcpHandlerOptions, type Json, MCP_BACKGROUNDS, MCP_BANNER_FONTS, MCP_COMPONENTS, MCP_CURSORS, MCP_DITHER_ENGINES, MCP_DITHER_PATTERNS, MCP_FINISHES, MCP_ONE_PROMPT_SETUP, MCP_PROMPTS, MCP_PROTOCOLS, MCP_RECIPES, type McpBackgroundEntry, type McpComponentEntry, type McpDocsProvider, type McpImageContent, type McpPromptDef, type McpRecipe, type McpTextContent, type McpToolAnnotations, type McpToolDef, type McpToolResult, createMcpHandler, findRecipe, generateBackgroundCode };
