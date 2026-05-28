/**
 * Runtime configuration loaded from environment variables.
 *
 * Each agent (Claude Desktop, Cowork, Claude Code, ClawBot) sets its
 * own LEADSIMPLE_ZAPIER_MCP_URL so usage is attributed per-agent and
 * different agents can have different action surfaces.
 */
const VALID_LOG_LEVELS = [
    "silent",
    "error",
    "warn",
    "info",
    "debug",
];
// Zapier's "Other" / generic MCP preset exposes a meta-tool API rather than
// surfacing each enabled action as its own MCP tool. These 14 names are the
// load-bearing surface — without them the agent can't discover, enable, or
// invoke any underlying app action. We treat them as meta and let the
// keep_meta_tools flag govern whether they pass through (default: true).
const META_TOOL_NAMES = new Set([
    "discover_zapier_actions",
    "enable_zapier_action",
    "disable_zapier_action",
    "list_enabled_zapier_actions",
    "execute_zapier_read_action",
    "execute_zapier_write_action",
    "send_feedback",
    "auto_provision_mcp",
    "list_zapier_skills",
    "get_zapier_skill",
    "create_zapier_skill",
    "update_zapier_skill",
    "delete_zapier_skill",
    "get_configuration_url",
]);
export const META_TOOL_SET = META_TOOL_NAMES;
function requireEnv(name) {
    const value = process.env[name];
    if (!value || value.trim().length === 0) {
        throw new Error(`[leadsimple-mcp] Missing required environment variable: ${name}. ` +
            `See .env.example for setup. Get your URL at https://mcp.zapier.com.`);
    }
    return value.trim();
}
function parseBool(value, fallback) {
    if (value === undefined)
        return fallback;
    return value.trim().toLowerCase() === "true";
}
function parseLogLevel(value) {
    if (!value)
        return "info";
    const lower = value.trim().toLowerCase();
    return VALID_LOG_LEVELS.includes(lower) ? lower : "info";
}
function parseTimeout(value) {
    if (!value)
        return 60_000;
    const n = Number.parseInt(value, 10);
    return Number.isFinite(n) && n > 0 ? n : 60_000;
}
function parseMatchTerms(raw) {
    const fallback = ["leadsimple"];
    if (!raw)
        return fallback;
    const terms = raw
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0);
    return terms.length > 0 ? terms : fallback;
}
function parsePrefix(raw) {
    // Default prefix. Empty string is allowed (means "no rename").
    if (raw === undefined)
        return "leadsimple_";
    return raw;
}
export function loadConfig() {
    const zapierMcpUrl = requireEnv("LEADSIMPLE_ZAPIER_MCP_URL");
    // Sanity check — Zapier MCP URLs are HTTPS only.
    if (!/^https:\/\//i.test(zapierMcpUrl)) {
        throw new Error(`[leadsimple-mcp] LEADSIMPLE_ZAPIER_MCP_URL must be an https:// URL. ` +
            `Got: ${zapierMcpUrl}`);
    }
    return {
        zapierMcpUrl,
        matchTerms: parseMatchTerms(process.env.LEADSIMPLE_MATCH_TERMS),
        // Default true: Zapier's generic preset routes ALL action invocations
        // through these meta tools, so dropping them would render the proxy
        // useless. Set to "false" only if you know the upstream surfaces
        // app-specific action tools directly (e.g. Claude/Cursor presets).
        keepMetaTools: parseBool(process.env.LEADSIMPLE_KEEP_META_TOOLS, true),
        toolPrefix: parsePrefix(process.env.LEADSIMPLE_TOOL_PREFIX),
        logLevel: parseLogLevel(process.env.LEADSIMPLE_LOG_LEVEL),
        timeoutMs: parseTimeout(process.env.LEADSIMPLE_TIMEOUT_MS),
    };
}
//# sourceMappingURL=config.js.map