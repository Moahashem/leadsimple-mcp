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
import { META_TOOL_SET } from "./config.js";
const LEADSIMPLE_BANNER = "[LeadSimple via Zapier]";
export function filterAndRename(upstream, config) {
    const kept = [];
    const seenExposed = new Set();
    let droppedCount = 0;
    let metaKeptCount = 0;
    for (const tool of upstream) {
        const isMeta = META_TOOL_SET.has(tool.name);
        const isLeadSimple = matchesLeadSimple(tool, config.matchTerms);
        if (!isLeadSimple) {
            if (isMeta && config.keepMetaTools) {
                // fall through — we'll expose the meta tool too
                metaKeptCount++;
            }
            else {
                droppedCount++;
                continue;
            }
        }
        const exposedName = renameTool(tool.name, config.toolPrefix, seenExposed);
        seenExposed.add(exposedName);
        const description = augmentDescription(tool, isMeta);
        kept.push({
            exposedName,
            upstreamName: tool.name,
            exposed: {
                ...tool,
                name: exposedName,
                description,
            },
        });
    }
    return { kept, droppedCount, metaKeptCount };
}
function matchesLeadSimple(tool, terms) {
    const hay = `${tool.name} ${tool.description ?? ""}`.toLowerCase();
    for (const term of terms) {
        if (hay.includes(term))
            return true;
    }
    return false;
}
/**
 * Apply the configured prefix and collision-resolve. Zapier sometimes
 * already prefixes tool names with the app slug (e.g. `leadsimple_…`).
 * We avoid double-prefixing in that case.
 */
function renameTool(upstreamName, prefix, taken) {
    if (prefix.length === 0)
        return uniqueify(upstreamName, taken);
    const lowerName = upstreamName.toLowerCase();
    const lowerPrefix = prefix.toLowerCase();
    if (lowerName.startsWith(lowerPrefix)) {
        return uniqueify(upstreamName, taken);
    }
    return uniqueify(`${prefix}${upstreamName}`, taken);
}
function uniqueify(name, taken) {
    if (!taken.has(name))
        return name;
    for (let i = 2; i < 1000; i++) {
        const candidate = `${name}_${i}`;
        if (!taken.has(candidate))
            return candidate;
    }
    // Fallback — should never hit in practice.
    return `${name}_dup`;
}
function augmentDescription(tool, isMeta) {
    const base = tool.description?.trim() ?? "";
    if (isMeta) {
        return base.length > 0
            ? `${base} (Zapier meta tool — exposed via leadsimple-mcp.)`
            : "Zapier meta tool — exposed via leadsimple-mcp.";
    }
    if (base.length === 0)
        return LEADSIMPLE_BANNER;
    if (base.toLowerCase().includes("leadsimple"))
        return base;
    return `${LEADSIMPLE_BANNER} ${base}`;
}
//# sourceMappingURL=filter.js.map