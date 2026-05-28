/**
 * Runtime configuration loaded from environment variables.
 *
 * Each agent (Claude Desktop, Cowork, Claude Code, ClawBot) sets its
 * own LEADSIMPLE_ZAPIER_MCP_URL so usage is attributed per-agent and
 * different agents can have different action surfaces.
 */
export type LogLevel = "silent" | "error" | "warn" | "info" | "debug";
export interface Config {
    /** The upstream Zapier MCP server URL (Streamable HTTP). */
    zapierMcpUrl: string;
    /** Substrings used to identify LeadSimple tools (lowercased). */
    matchTerms: string[];
    /** Whether to keep Zapier meta tools (e.g. get_configuration_url). */
    keepMetaTools: boolean;
    /** Prefix added to exposed tool names. May be empty. */
    toolPrefix: string;
    /** Log level. */
    logLevel: LogLevel;
    /** Per-request timeout in ms. */
    timeoutMs: number;
}
export declare const META_TOOL_SET: ReadonlySet<string>;
export declare function loadConfig(): Config;
//# sourceMappingURL=config.d.ts.map