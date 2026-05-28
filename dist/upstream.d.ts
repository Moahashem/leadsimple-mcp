/**
 * Upstream MCP client — connects to the Zapier MCP server over
 * Streamable HTTP and exposes `listTools` / `callTool` to the rest of
 * the proxy.
 *
 * Zapier MCP is a *remote* MCP server (https://mcp.zapier.com/...). It
 * speaks the modern Streamable HTTP transport. We open one client per
 * leadsimple-mcp process and reuse it for the lifetime of the stdio
 * server.
 */
import type { CallToolResult, Tool } from "@modelcontextprotocol/sdk/types.js";
import type { Config } from "./config.js";
export declare class UpstreamClient {
    private readonly config;
    private client;
    private transport;
    private connected;
    constructor(config: Config);
    connect(): Promise<void>;
    close(): Promise<void>;
    /**
     * List all tools currently exposed by the Zapier MCP server. We
     * paginate through any cursor-style responses so we never miss tools
     * on a large server.
     */
    listAllTools(): Promise<Tool[]>;
    /**
     * Invoke a tool by its upstream name (the original Zapier MCP name —
     * unprefixed). The proxy is responsible for mapping back from the
     * `leadsimple_*` name we expose to the agent.
     */
    callTool(upstreamName: string, args: Record<string, unknown>): Promise<CallToolResult>;
}
//# sourceMappingURL=upstream.d.ts.map