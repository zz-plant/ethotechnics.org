/**
 * Retrieval telemetry for public taxonomy pages.
 *
 * AI answers happen in private chat windows, so a verified live-fetcher hit on a leaf
 * page is one of the few aggregate views into what people ask about. Actor classes are
 * kept separate: live user fetchers are not search-index crawlers, training crawlers,
 * monitors or ordinary browsers. No query string, prompt, raw IP or raw User-Agent is
 * stored; provider claims are only trusted when the caller's address matches a
 * configured CIDR range or Cloudflare marks the bot verified.
 */

export type RetrievalActor =
  | "human"
  | "live-fetcher"
  | "search-index"
  | "training"
  | "monitor"
  | "unknown";

export type RetrievalLabelKind =
  "failure-name" | "operational-problem" | "framework-label";

export type RetrievalTaxonomyNode = {
  path: string;
  family: string;
  kind: "hub" | "leaf";
  labelKind: RetrievalLabelKind;
};

export type RetrievalEvent = {
  path: string;
  family: string;
  kind: "hub" | "leaf";
  labelKind: RetrievalLabelKind;
  actor: RetrievalActor;
  provider: string | null;
  ipVerified: boolean;
  status: number;
  method: "GET" | "HEAD";
  hourUtc: number;
};

type FamilyConfig = {
  labelKind: RetrievalLabelKind;
  maxSegments: number;
};

const FAMILIES: Record<string, FamilyConfig> = {
  casebook: { labelKind: "failure-name", maxSegments: 3 },
  triage: { labelKind: "failure-name", maxSegments: 2 },
  mechanisms: { labelKind: "framework-label", maxSegments: 3 },
  standards: { labelKind: "framework-label", maxSegments: 3 },
  glossary: { labelKind: "framework-label", maxSegments: 2 },
  explainers: { labelKind: "framework-label", maxSegments: 2 },
  artifacts: { labelKind: "framework-label", maxSegments: 2 },
  research: { labelKind: "framework-label", maxSegments: 4 },
  diagnostics: { labelKind: "operational-problem", maxSegments: 2 },
  evals: { labelKind: "operational-problem", maxSegments: 3 },
  validators: { labelKind: "operational-problem", maxSegments: 2 },
  "use-cases": { labelKind: "operational-problem", maxSegments: 3 },
  method: { labelKind: "framework-label", maxSegments: 1 },
  about: { labelKind: "framework-label", maxSegments: 1 },
  start: { labelKind: "framework-label", maxSegments: 1 },
  governance: { labelKind: "framework-label", maxSegments: 1 },
  roles: { labelKind: "framework-label", maxSegments: 2 },
};

const SEGMENT = /^[a-z0-9][a-z0-9-]*$/;

/** Normalize a public taxonomy path; query strings, APIs, assets and unknown paths return null. */
export const classifyRetrievalPath = (
  pathname: string,
): RetrievalTaxonomyNode | null => {
  const trimmed = pathname.split(/[?#]/, 1)[0] ?? "";
  const path = trimmed.replace(/\/+$/, "");
  if (path.length === 0 || path.length > 160) return null;
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  const [family, ...rest] = segments;
  if (!family || !Object.hasOwn(FAMILIES, family)) return null;
  const config = FAMILIES[family];
  if (!config || segments.length > config.maxSegments) return null;
  if (segments.some((segment) => !SEGMENT.test(segment))) return null;
  return {
    path: `/${segments.join("/")}`,
    family,
    kind: rest.length === 0 ? "hub" : "leaf",
    labelKind: config.labelKind,
  };
};

const LIVE_FETCHERS = [
  "ChatGPT-User",
  "Claude-User",
  "Perplexity-User",
  "MistralAI-User",
] as const;
const SEARCH_INDEX = [
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Amazonbot",
  "Googlebot",
  "Bingbot",
  "DuckDuckBot",
] as const;
const TRAINING = [
  "GPTBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "anthropic-ai",
  "meta-externalagent",
  "Bytespider",
] as const;
const MONITORS = [
  "UptimeRobot",
  "Pingdom",
  "BetterStack",
  "StatusCake",
  "Site24x7",
  "Datadog",
  "NewRelic",
  "Healthchecks.io",
] as const;

const match = (userAgent: string, agents: readonly string[]): string | null => {
  const lower = userAgent.toLowerCase();
  return agents.find((agent) => lower.includes(agent.toLowerCase())) ?? null;
};

export const classifyRetrievalActor = (
  userAgent: string | null,
): { actor: RetrievalActor; provider: string | null } => {
  const ua = userAgent?.trim() ?? "";
  if (ua.length === 0) return { actor: "unknown", provider: null };
  const live = match(ua, LIVE_FETCHERS);
  if (live) return { actor: "live-fetcher", provider: live };
  const search = match(ua, SEARCH_INDEX);
  if (search) return { actor: "search-index", provider: search };
  const training = match(ua, TRAINING);
  if (training) return { actor: "training", provider: training };
  const monitor = match(ua, MONITORS);
  if (monitor) return { actor: "monitor", provider: monitor };
  if (
    /mozilla\/5\.0/i.test(ua) &&
    !/\b(?:bot|crawler|spider|headless|scraper)\b/i.test(ua)
  ) {
    return { actor: "human", provider: null };
  }
  return { actor: "unknown", provider: null };
};

type ParsedIp = { version: 4 | 6; value: bigint };
type ParsedCidr = { version: 4 | 6; network: bigint; mask: bigint };

const parseIpv4 = (value: string): ParsedIp | null => {
  const parts = value.split(".");
  if (parts.length !== 4) return null;
  let result = 0n;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const number = Number(part);
    if (number < 0 || number > 255) return null;
    result = (result << 8n) | BigInt(number);
  }
  return { version: 4, value: result };
};

const parseIpv6 = (value: string): ParsedIp | null => {
  if (!value.includes(":") || value.includes(".")) return null;
  const halves = value.toLowerCase().split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  if (halves.length === 1 && left.length !== 8) return null;
  if (left.length + right.length > 8) return null;
  const missing = halves.length === 2 ? 8 - left.length - right.length : 0;
  const groups = [
    ...left,
    ...Array.from({ length: missing }, () => "0"),
    ...right,
  ];
  let result = 0n;
  for (const group of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(group)) return null;
    result = (result << 16n) | BigInt(Number.parseInt(group, 16));
  }
  return { version: 6, value: result };
};

const parseIp = (value: string): ParsedIp | null =>
  value.includes(":") ? parseIpv6(value) : parseIpv4(value);

const parseCidr = (cidr: string): ParsedCidr | null => {
  const [address, prefixText] = cidr.trim().split("/");
  if (!address) return null;
  const ip = parseIp(address);
  if (!ip) return null;
  const bits = ip.version === 4 ? 32 : 128;
  const prefix = prefixText === undefined ? bits : Number(prefixText);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > bits) return null;
  const hostBits = BigInt(bits - prefix);
  const allBits = (1n << BigInt(bits)) - 1n;
  const mask = allBits ^ ((1n << hostBits) - 1n);
  return { version: ip.version, network: ip.value & mask, mask };
};

export const ipMatchesCidr = (ip: string, cidr: string): boolean => {
  const parsedIp = parseIp(ip.trim());
  const parsedCidr = parseCidr(cidr);
  if (!parsedIp || !parsedCidr || parsedIp.version !== parsedCidr.version)
    return false;
  return (parsedIp.value & parsedCidr.mask) === parsedCidr.network;
};

const parseCidrMap = (
  raw: string | undefined,
): Record<string, readonly string[]> => {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
      return {};
    const map: Record<string, readonly string[]> = {};
    for (const [provider, ranges] of Object.entries(parsed)) {
      if (
        Array.isArray(ranges) &&
        ranges.every((range) => typeof range === "string")
      )
        map[provider] = ranges;
    }
    return map;
  } catch {
    return {};
  }
};

export const verifyProviderIp = (
  ip: string,
  provider: string,
  ranges: Record<string, readonly string[]>,
): boolean =>
  Object.entries(ranges)
    .filter(([name]) => name.toLowerCase() === provider.toLowerCase())
    .some(([, cidrs]) => cidrs.some((cidr) => ipMatchesCidr(ip, cidr)));

const cloudflareVerifiedBot = (request: Request): boolean => {
  const cf: unknown = Reflect.get(request, "cf");
  if (typeof cf !== "object" || cf === null) return false;
  const botManagement: unknown = Reflect.get(cf, "botManagement");
  return (
    typeof botManagement === "object" &&
    botManagement !== null &&
    Reflect.get(botManagement, "verifiedBot") === true
  );
};

const clientAddress = (request: Request): string =>
  request.headers.get("cf-connecting-ip")?.trim() ??
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  "";

export const buildRetrievalEvent = ({
  request,
  pathname,
  status,
  providerCidrs,
  now = new Date(),
}: {
  request: Request;
  pathname: string;
  status: number;
  providerCidrs?: string;
  now?: Date;
}): RetrievalEvent | null => {
  const node = classifyRetrievalPath(pathname);
  if (!node) return null;
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") return null;
  const { actor, provider } = classifyRetrievalActor(
    request.headers.get("user-agent"),
  );
  const ipVerified =
    provider !== null &&
    (verifyProviderIp(
      clientAddress(request),
      provider,
      parseCidrMap(providerCidrs),
    ) ||
      (actor === "live-fetcher" && cloudflareVerifiedBot(request)));
  return {
    path: node.path,
    family: node.family,
    kind: node.kind,
    labelKind: node.labelKind,
    actor,
    provider,
    ipVerified,
    status,
    method: method === "HEAD" ? "HEAD" : "GET",
    hourUtc: now.getUTCHours(),
  };
};

type AnalyticsBinding = {
  writeDataPoint(point: {
    indexes?: string[];
    blobs?: string[];
    doubles?: number[];
  }): void;
};

export type RetrievalEnv = {
  EVENTS?: AnalyticsBinding;
  RETRIEVAL_PROVIDER_CIDRS?: string;
};

/** Write one closed retrieval event; never throws into the response path. */
export const recordRetrieval = (
  env: RetrievalEnv | undefined,
  request: Request,
  pathname: string,
  status: number,
): void => {
  try {
    if (!env?.EVENTS) return;
    const event = buildRetrievalEvent({
      request,
      pathname,
      status,
      providerCidrs: env.RETRIEVAL_PROVIDER_CIDRS,
    });
    if (!event) return;
    env.EVENTS.writeDataPoint({
      indexes: ["retrieval"],
      blobs: ["retrieval", JSON.stringify(event)],
      doubles: [event.ipVerified ? 1 : 0, event.status],
    });
  } catch {
    // Telemetry must never affect the response.
  }
};
