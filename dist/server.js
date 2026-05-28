/**
 * MCP server bootstrap.
 *
 * Connects to the upstream Zapier MCP server, lists tools, filters to
 * the LeadSimple subset, and re-exposes them over stdio so any
 * MCP-compatible agent (Claude Desktop, Cowork, Claude Code, ClawBot)
 * can use them.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { filterAndRename } from "./filter.js";
import { log } from "./log.js";
import { UpstreamClient } from "./upstream.js";
const SERVER_NAME = "leadsimple-mcp";
const SERVER_VERSION = "0.1.0";
export async function buildServer(config) {
    const upstream = new UpstreamClient(config);
    log.info("bootstrapping MCP server", {
        upstreamHost: new URL(config.zapierMcpUrl).host,
        matchTerms: config.matchTerms,
        toolPrefix: config.toolPrefix,
        keepMetaTools: config.keepMetaTools,
    });
    const initialTools = await upstream.listAllTools();
    const initial = filterAndRename(initialTools, config);
    log.info(`discovered ${initialTools.length} upstream tools → ` +
        `${initial.kept.length} LeadSimple tools exposed ` +
        `(${initial.droppedCount} dropped, ${initial.metaKeptCount} meta kept)`);
    if (initial.kept.length === 0) {
        log.warn("no LeadSimple tools found upstream. Open https://mcp.zapier.com, " +
            "pick your server, and add LeadSimple actions on the Configure tab. " +
            "Then restart this MCP. (You can also widen LEADSIMPLE_MATCH_TERMS.)");
    }
    // Map exposed → upstream + tool def. Refreshed on each ListTools call so
    // newly-enabled actions show up without restarting the proxy.
    let mappings = indexMappings(initial.kept);
    const server = new Server({ name: SERVER_NAME, version: SERVER_VERSION }, { capabilities: { tools: {} } });
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        try {
            const tools = await upstream.listAllTools();
            const result = filterAndRename(tools, config);
            mappings = indexMappings(result.kept);
            log.debug(`list_tools: ${result.kept.length} exposed (${result.droppedCount} dropped)`);
            return { tools: result.kept.map((m) => m.exposed) };
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            log.error(`list_tools failed: ${msg}`);
            // Fall back to last known good mappings so the agent still sees tools.
            return { tools: Array.from(mappings.values()).map((m) => m.exposed) };
        }
    });
    server.setRequestHandler(CallToolRequestSchema, async (req) => {
        const { name, arguments: rawArgs } = req.params;
        const mapping = mappings.get(name);
        if (!mapping) {
            return {
                content: [
                    {
                        type: "text",
                        text: `Unknown LeadSimple tool: ${name}. ` +
                            `Available tools start with the configured prefix. ` +
                            `If the action exists on https://mcp.zapier.com but isn't ` +
                            `appearing, widen LEADSIMPLE_MATCH_TERMS or set ` +
                            `LEADSIMPLE_KEEP_META_TOOLS=true.`,
                    },
                ],
                isError: true,
            };
        }
        try {
            const args = (rawArgs ?? {});
            const result = await upstream.callTool(mapping.upstreamName, args);
            return result;
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            log.warn(`tool call failed: ${name} → ${mapping.upstreamName} — ${msg}`);
            return {
                content: [
                    {
                        type: "text",
                        text: `Error invoking ${name} via Zapier MCP: ${msg}`,
                    },
                ],
                isError: true,
            };
        }
    });
    return { server, upstream, toolCount: initial.kept.length };
}
function indexMappings(kept) {
    const m = new Map();
    for (const k of kept)
        m.set(k.exposedName, k);
    return m;
}
//# sourceMappingURL=server.js.map