#!/usr/bin/env node
/**
 * leadsimple-mcp — stdio entry point.
 *
 * Spawned by an MCP-compatible client (Claude Desktop, Cowork,
 * Claude Code, ClawBot, etc.). Reads/writes the MCP protocol on
 * stdin/stdout; all logging goes to stderr.
 *
 * Architecture: thin proxy.
 *   client → stdio → leadsimple-mcp → Streamable HTTP → mcp.zapier.com
 *
 * The proxy filters Zapier MCP's tool surface to LeadSimple-only
 * actions and prefixes them so they're discoverable in the agent.
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config.js";
import { log, setLogLevel } from "./log.js";
import { buildServer } from "./server.js";
async function main() {
    const config = loadConfig();
    setLogLevel(config.logLevel);
    const { server, upstream, toolCount } = await buildServer(config);
    const cleanShutdown = async (reason) => {
        log.info(`shutting down: ${reason}`);
        try {
            await upstream.close();
        }
        catch {
            // best effort
        }
        process.exit(0);
    };
    process.on("SIGINT", () => void cleanShutdown("SIGINT"));
    process.on("SIGTERM", () => void cleanShutdown("SIGTERM"));
    const transport = new StdioServerTransport();
    await server.connect(transport);
    log.info(`ready — ${toolCount} LeadSimple tools available over stdio`);
}
main().catch((err) => {
    const msg = err instanceof Error ? err.stack ?? err.message : String(err);
    process.stderr.write(`[leadsimple-mcp fatal] ${msg}\n`);
    process.exit(1);
});
//# sourceMappingURL=index.js.map