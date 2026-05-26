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

const VALID_LOG_LEVELS: ReadonlyArray<LogLevel> = [
  "silent",
  "error",
  "warn",
  "info",
  "debug",
];

const META_TOOL_NAMES = new Set([
  "get_configuration_url",
  // Zapier may add additional meta tools over time. Keep this list small —
  // the env var LEADSIMPLE_KEEP_META_TOOLS=true is the escape hatch.
]);

export const META_TOOL_SET: ReadonlySet<string> = META_TOOL_NAMES;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(
      `[leadsimple-mcp] Missing required environment variable: ${name}. ` +
        `See .env.example for setup. Get your URL at https://mcp.zapier.com.`,
    );
  }
  return value.trim();
}

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.trim().toLowerCase() === "true";
}

function parseLogLevel(value: string | undefined): LogLevel {
  if (!value) return "info";
  const lower = value.trim().toLowerCase() as LogLevel;
  return VALID_LOG_LEVELS.includes(lower) ? lower : "info";
}

function parseTimeout(value: string | undefined): number {
  if (!value) return 60_000;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : 60_000;
}

function parseMatchTerms(raw: string | undefined): string[] {
  const fallback = ["leadsimple"];
  if (!raw) return fallback;
  const terms = raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0);
  return terms.length > 0 ? terms : fallback;
}

function parsePrefix(raw: string | undefined): string {
  // Default prefix. Empty string is allowed (means "no rename").
  if (raw === undefined) return "leadsimple_";
  return raw;
}

export function loadConfig(): Config {
  const zapierMcpUrl = requireEnv("LEADSIMPLE_ZAPIER_MCP_URL");
  // Sanity check — Zapier MCP URLs are HTTPS only.
  if (!/^https:\/\//i.test(zapierMcpUrl)) {
    throw new Error(
      `[leadsimple-mcp] LEADSIMPLE_ZAPIER_MCP_URL must be an https:// URL. ` +
        `Got: ${zapierMcpUrl}`,
    );
  }
  return {
    zapierMcpUrl,
    matchTerms: parseMatchTerms(process.env.LEADSIMPLE_MATCH_TERMS),
    keepMetaTools: parseBool(process.env.LEADSIMPLE_KEEP_META_TOOLS, false),
    toolPrefix: parsePrefix(process.env.LEADSIMPLE_TOOL_PREFIX),
    logLevel: parseLogLevel(process.env.LEADSIMPLE_LOG_LEVEL),
    timeoutMs: parseTimeout(process.env.LEADSIMPLE_TIMEOUT_MS),
  };
}
