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
export {};
//# sourceMappingURL=index.d.ts.map