/**
 * LeadSimple tool filter + renamer.
 *
 * Zapier MCP exposes every action you've enabled on the server —
 * potentially across many apps. This proxy is LeadSimple-specific, so
 * we drop anything that doesn't look like a LeadSimple action and
 * prefix the survivors so they stand out in the agent's tool list.
 *
 * Matching strategy:
 *   - Case-insensitive substring match against the tool's name OR description
 *   - Configurable terms via LEADSIMPLE_MATCH_TERMS (default: "leadsimple")
 *   - Optional escape hatch for Zapier meta tools via LEADSIMPLE_KEEP_META_TOOLS
 */
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { type Config } from "./config.js";
export interface ToolMapping {
    /** Name we expose to the agent over stdio. Always prefixed. */
    exposedName: string;
    /** Original name on the Zapier MCP server. */
    upstreamName: string;
    /** Full Tool definition with the exposed name + augmented description. */
    exposed: Tool;
}
export declare function filterAndRename(upstream: Tool[], config: Config): {
    kept: ToolMapping[];
    droppedCount: number;
    metaKeptCount: number;
};
//# sourceMappingURL=filter.d.ts.map