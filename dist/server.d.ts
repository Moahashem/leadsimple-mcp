/**
 * MCP server bootstrap.
 *
 * Connects to the upstream Zapier MCP server, lists tools, filters to
 * the LeadSimple subset, and re-exposes them over stdio so any
 * MCP-compatible agent (Claude Desktop, Cowork, Claude Code, ClawBot)
 * can use them.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import type { Config } from "./config.js";
import { UpstreamClient } from "./upstream.js";
export interface BuiltServer {
    server: Server;
    upstream: UpstreamClient;
    toolCount: number;
}
export declare function buildServer(config: Config): Promise<BuiltServer>;
//# sourceMappingURL=server.d.ts.map