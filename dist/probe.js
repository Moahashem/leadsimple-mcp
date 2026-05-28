#!/usr/bin/env node
/**
 * Diagnostic probe — connects to the upstream Zapier MCP server, lists
 * every tool, and prints a side-by-side view of which ones would be
 * exposed by leadsimple-mcp under the current configuration.
 *
 * Run:
 *   LEADSIMPLE_ZAPIER_MCP_URL=https://... npm run probe
 *
 * Useful for:
 *   - Confirming the Zapier MCP URL works
 *   - Sanity-checking that your enabled LeadSimple actions are visible
 *   - Tuning LEADSIMPLE_MATCH_TERMS when something isn't showing up
 */
import { loadConfig } from "./config.js";
import { filterAndRename } from "./filter.js";
import { setLogLevel } from "./log.js";
import { UpstreamClient } from "./upstream.js";
async function main() {
    const config = loadConfig();
    setLogLevel(config.logLevel);
    const upstream = new UpstreamClient(config);
    const tools = await upstream.listAllTools();
    const result = filterAndRename(tools, config);
    const dropped = tools.length - result.kept.length;
    // eslint-disable-next-line no-console
    console.log(`\nUpstream Zapier MCP host: ${new URL(config.zapierMcpUrl).host}`);
    // eslint-disable-next-line no-console
    console.log(`Match terms: ${config.matchTerms.join(", ")}`);
    // eslint-disable-next-line no-console
    console.log(`Tool prefix: "${config.toolPrefix}"`);
    // eslint-disable-next-line no-console
    console.log(`Keep meta tools: ${config.keepMetaTools}\n`);
    // eslint-disable-next-line no-console
    console.log(`Upstream advertises ${tools.length} tools total.`);
    // eslint-disable-next-line no-console
    console.log(`Of those, ${result.kept.length} would be exposed by leadsimple-mcp ` +
        `(${dropped} dropped).\n`);
    if (result.kept.length > 0) {
        // eslint-disable-next-line no-console
        console.log("Exposed LeadSimple tools:");
        for (const m of result.kept) {
            // eslint-disable-next-line no-console
            console.log(`  - ${m.exposedName}  (upstream: ${m.upstreamName})`);
        }
    }
    else {
        // eslint-disable-next-line no-console
        console.log("No tools matched. Open https://mcp.zapier.com → your server → " +
            "Configure tab → add LeadSimple actions. Then re-run this probe.");
    }
    if (dropped > 0) {
        // eslint-disable-next-line no-console
        console.log("\nUpstream tools NOT exposed (would be filtered out):");
        const exposedSet = new Set(result.kept.map((k) => k.upstreamName));
        for (const t of tools) {
            if (exposedSet.has(t.name))
                continue;
            // eslint-disable-next-line no-console
            console.log(`  - ${t.name}`);
        }
    }
    await upstream.close();
}
main().catch((err) => {
    const msg = err instanceof Error ? err.stack ?? err.message : String(err);
    process.stderr.write(`[leadsimple-mcp probe fatal] ${msg}\n`);
    process.exit(1);
});
//# sourceMappingURL=probe.js.map