import { describe, expect, it } from "bun:test";
import {
  buildRetrievalEvent,
  classifyRetrievalActor,
  classifyRetrievalPath,
  ipMatchesCidr,
  recordRetrieval,
  verifyProviderIp,
} from "./retrieval-telemetry";

describe("retrieval taxonomy paths", () => {
  it("classifies failure names, operational problems and framework labels", () => {
    expect(classifyRetrievalPath("/casebook/healthcare-ai")).toEqual({
      path: "/casebook/healthcare-ai",
      family: "casebook",
      kind: "leaf",
      labelKind: "failure-name",
    });
    expect(classifyRetrievalPath("/triage?x=1")).toEqual({
      path: "/triage",
      family: "triage",
      kind: "hub",
      labelKind: "failure-name",
    });
    expect(classifyRetrievalPath("/diagnostics/delegation-audit")).toEqual({
      path: "/diagnostics/delegation-audit",
      family: "diagnostics",
      kind: "leaf",
      labelKind: "operational-problem",
    });
    expect(classifyRetrievalPath("/standards/std-08-delegation")).toEqual({
      path: "/standards/std-08-delegation",
      family: "standards",
      kind: "leaf",
      labelKind: "framework-label",
    });
    expect(classifyRetrievalPath("/method")).toEqual({
      path: "/method",
      family: "method",
      kind: "hub",
      labelKind: "framework-label",
    });
  });

  it("leaves APIs, assets, unknown paths and malformed segments out", () => {
    for (const path of [
      "/api/health",
      "/_astro/app.js",
      "/unknown",
      "/casebook/Bad",
      "/glossary/a/b/c",
      "",
    ]) {
      expect(classifyRetrievalPath(path)).toBeNull();
    }
  });
});

describe("retrieval actors and verification", () => {
  it("keeps live fetchers separate from search-index, training and monitor bots", () => {
    expect(
      classifyRetrievalActor("Mozilla/5.0 (compatible; ChatGPT-User/1.0)"),
    ).toEqual({
      actor: "live-fetcher",
      provider: "ChatGPT-User",
    });
    expect(
      classifyRetrievalActor("Mozilla/5.0 (compatible; OAI-SearchBot/1.0)"),
    ).toEqual({
      actor: "search-index",
      provider: "OAI-SearchBot",
    });
    expect(
      classifyRetrievalActor("Mozilla/5.0 (compatible; GPTBot/1.2)"),
    ).toEqual({
      actor: "training",
      provider: "GPTBot",
    });
    expect(classifyRetrievalActor("UptimeRobot/2.0")).toEqual({
      actor: "monitor",
      provider: "UptimeRobot",
    });
    expect(classifyRetrievalActor("Mozilla/5.0 Chrome/130")).toEqual({
      actor: "human",
      provider: null,
    });
    expect(classifyRetrievalActor("curl/8.0")).toEqual({
      actor: "unknown",
      provider: null,
    });
  });

  it("verifies IPv4 and IPv6 CIDR ranges and refuses unconfigured providers", () => {
    expect(ipMatchesCidr("203.0.113.5", "203.0.113.0/24")).toBe(true);
    expect(ipMatchesCidr("203.0.114.5", "203.0.113.0/24")).toBe(false);
    expect(ipMatchesCidr("2001:db8::1", "2001:db8::/32")).toBe(true);
    expect(
      verifyProviderIp("203.0.113.5", "chatgpt-user", {
        "ChatGPT-User": ["203.0.113.0/24"],
      }),
    ).toBe(true);
    expect(
      verifyProviderIp("203.0.113.5", "Claude-User", {
        "ChatGPT-User": ["203.0.113.0/24"],
      }),
    ).toBe(false);
  });

  it("builds a closed event and records it without query text or raw identity", () => {
    const request = new Request(
      "https://ethotechnics.org/diagnostics/delegation-audit?secret=1",
      {
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; ChatGPT-User/1.0)",
          "cf-connecting-ip": "203.0.113.5",
        },
      },
    );
    const event = buildRetrievalEvent({
      request,
      pathname: "/diagnostics/delegation-audit",
      status: 200,
      providerCidrs: JSON.stringify({ "ChatGPT-User": ["203.0.113.0/24"] }),
      now: new Date("2026-12-25T14:00:00Z"),
    });
    expect(event?.path).toBe("/diagnostics/delegation-audit");
    expect(event?.actor).toBe("live-fetcher");
    expect(event?.ipVerified).toBe(true);
    expect(event?.hourUtc).toBe(14);
    expect(JSON.stringify(event)).not.toContain("secret");
    expect(JSON.stringify(event)).not.toContain("203.0.113.5");

    const points: unknown[] = [];
    recordRetrieval(
      { EVENTS: { writeDataPoint: (point) => points.push(point) } },
      request,
      "/diagnostics/delegation-audit",
      200,
    );
    expect(points).toHaveLength(1);
  });

  it("skips non-taxonomy paths and non-GET requests", () => {
    const points: unknown[] = [];
    const env = {
      EVENTS: { writeDataPoint: (point: unknown) => points.push(point) },
    };
    recordRetrieval(
      env,
      new Request("https://ethotechnics.org/api/health"),
      "/api/health",
      200,
    );
    recordRetrieval(
      env,
      new Request("https://ethotechnics.org/method", { method: "POST" }),
      "/method",
      200,
    );
    expect(points).toEqual([]);
  });
});
