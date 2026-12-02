import { describe, expect, it, mock } from "bun:test";
import type { APIContext } from "astro";

import { onRequest } from "./middleware";

describe("middleware", () => {
  it("redirects www.ethotechnics.org to the apex", async () => {
    const redirectCases = [
      {
        url: "https://www.ethotechnics.org/glossary?foo=bar",
        host: "www.ethotechnics.org",
        expectedLocation: "https://ethotechnics.org/glossary?foo=bar",
      },
      {
        url: "https://www.ethotechnics.org/mixed?foo=bar",
        host: "WWW.EthoTechnics.Org",
        expectedLocation: "https://ethotechnics.org/mixed?foo=bar",
      },
    ];

    for (const { url, host, expectedLocation } of redirectCases) {
      const request = new Request(url);
      // Bun's Request constructor strips the forbidden Host header,
      // so patch headers.get to return the test host value.
      const originalGet = request.headers.get.bind(request.headers);
      request.headers.get = (key: string) =>
        key.toLowerCase() === "host" ? host : originalGet(key);
      const next = mock(() => Promise.resolve(new Response("next")));

      const response = await onRequest(
        { request, locals: {} as App.Locals } as APIContext,
        next,
      );

      if (!response) {
        throw new Error("Expected redirect response");
      }

      expect(response.status).toBe(301);
      expect(response.headers.get("Location")).toBe(expectedLocation);
      expect(response.headers.get("Strict-Transport-Security")).toContain(
        "max-age",
      );
      expect(response.headers.get("Referrer-Policy")).toBe(
        "strict-origin-when-cross-origin",
      );
      expect(response.headers.get("X-Frame-Options")).toBe("DENY");
      expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(response.headers.get("Permissions-Policy")).toBe(
        "camera=(), geolocation=(), microphone=(), payment=()",
      );
      expect(next).not.toHaveBeenCalled();
    }
  });

  it("skips redirects when host header is missing or empty", async () => {
    const cases: Array<HeadersInit | undefined> = [undefined, { host: "" }];

    for (const headers of cases) {
      const request = new Request("https://example.com/path", { headers });
      const next = mock(() => Promise.resolve(new Response("next")));

      const response = await onRequest(
        { request, locals: {} as App.Locals } as APIContext,
        next,
      );

      if (!response) {
        throw new Error("Expected next response");
      }

      expect(response.status).toBe(200);
      expect(await response.text()).toBe("next");
      expect(response.headers.get("Strict-Transport-Security")).toContain(
        "max-age",
      );
      expect(response.headers.get("Referrer-Policy")).toBe(
        "strict-origin-when-cross-origin",
      );
      expect(response.headers.get("X-Frame-Options")).toBe("DENY");
      expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(response.headers.get("Permissions-Policy")).toBe(
        "camera=(), geolocation=(), microphone=(), payment=()",
      );
      expect(next).toHaveBeenCalledTimes(1);
    }
  });

  it("redirects legacy and consolidated paths with 301", async () => {
    const retiredPaths = [
      ["/diagnostics/system-auditor", "/diagnostics/delegation-audit"],
      ["/diagnostics/governance-gap-score", "/diagnostics/delegation-audit"],
      ["/tools/governance-gap-score", "/diagnostics/delegation-audit"],
      ["/diagnostics/capacity-forecaster", "/diagnostics"],
      ["/diagnostics/maintenance-simulator", "/diagnostics"],
      ["/diagnostics/maintenance-debt-calculator", "/diagnostics"],
      ["/agent-toolkit", "/archive/retired-tools"],
      ["/agent-toolkit/quick-answers", "/archive/retired-tools"],
      ["/agent-toolkit/teaching-flows", "/archive/retired-tools"],
      ["/institute/how-studio-fits", "/commissioned-work"],
      ["/security", "/security/vulnerability-disclosure"],
      ["/archive", "/archive/retired-tools"],
      ...["v1.0.0", "v1.1.0"].map((version) => [
        `/agent-toolkit/ethotechnics-agent-prompt-pack-${version}.md`,
        `/archive/retired-tools/ethotechnics-agent-prompt-pack-${version}.md`,
      ]),
    ];
    const glossaryAliases = [
      ["/glossary/contestability-guarantee", "/glossary/contestability"],
      ["/glossary/structural-corrigibility", "/glossary/exception-learning"],
      [
        "/glossary/human-override-lanes",
        "/mechanisms/patterns/intervention-specification",
      ],
      ["/glossary/utility-expiry", "/glossary/binding-clock"],
      ["/glossary/moral-drift-control", "/standards/std-08-delegation"],
      [
        "/glossary/distributed-accountability-protocols",
        "/glossary/authority-grant",
      ],
      [
        "/glossary/ethotechnic-failure-taxonomy",
        "/glossary?section=failure-modes",
      ],
      [
        "/glossary/boundary-of-acceptable-harm",
        "/standards/std-06-human-impact-safety-case",
      ],
      ["/glossary/decision-debt-ledger", "/glossary/correction-capacity"],
      ["/glossary/moral-feature-gating", "/mechanisms/patterns/admission-gate"],
      [
        "/glossary/pathways-to-restitution",
        "/research/scholarly-crossings#corrigibility-ladder",
      ],
      // Retired in the November 2026 cut: into a kept entry, or to the page
      // that already covers the term.
      ["/glossary/moral-latency", "/glossary/time-to-halt"],
      ["/glossary/consent-journey", "/explainers/consent-journey"],
      [
        "/glossary/halt-stratification",
        "/mechanisms/patterns/halt-tier-register",
      ],
      ["/glossary/extraction", "/research/theory/the-human-subsidy"],
    ];
    // Retired per-entry subpages that search engines still list. Each lands on
    // its entry in one hop; a renamed entry lands on its new name.
    const legacyGlossaryEntries = [
      [
        "/glossary/entries/design-authority/overview/",
        "/explainers/design-authority",
      ],
      ["/glossary/entries/time-to-halt/status", "/glossary/time-to-halt"],
      ["/glossary/entries/fail-silent", "/glossary/stoppability"],
      [
        "/glossary/entries/contestability-guarantee/overview",
        "/glossary/contestability",
      ],
    ];
    const pathCases = [
      ...glossaryAliases.map(([from, to]) => ({
        url: `https://ethotechnics.org${from}`,
        expectedLocation: `https://ethotechnics.org${to}`,
      })),
      ...legacyGlossaryEntries.map(([from, to]) => ({
        url: `https://ethotechnics.org${from}`,
        expectedLocation: `https://ethotechnics.org${to}`,
      })),
      ...retiredPaths.flatMap(([from, to]) => [
        {
          url: `https://ethotechnics.org${from}`,
          expectedLocation: `https://ethotechnics.org${to}`,
        },
        {
          url: `https://ethotechnics.org${from}/?from=legacy`,
          expectedLocation: `https://ethotechnics.org${to}?from=legacy`,
        },
      ]),
      {
        url: "https://ethotechnics.org/diy-packs",
        expectedLocation: "https://ethotechnics.org/archive/retired-tools",
      },
      {
        url: "https://ethotechnics.org/bundles/procurement-clause-pack",
        expectedLocation: "https://ethotechnics.org/archive/retired-tools",
      },
      {
        url: "https://ethotechnics.org/bindings",
        expectedLocation: "https://ethotechnics.org/archive/retired-tools",
      },
      {
        url: "https://ethotechnics.org/incompatible",
        expectedLocation: "https://ethotechnics.org/method#incompatible",
      },
      {
        url: "https://ethotechnics.org/failure",
        expectedLocation: "https://ethotechnics.org/triage",
      },
      {
        url: "https://ethotechnics.org/failure/cant-stop",
        expectedLocation: "https://ethotechnics.org/triage#cant-stop",
      },
      {
        url: "https://ethotechnics.org/triage/decision-appealed",
        expectedLocation: "https://ethotechnics.org/triage#decision-appealed",
      },
      {
        // No failure state has this slug. The prefix rewrite used to send it
        // to /triage/unauthorized-action, which answered 404.
        url: "https://ethotechnics.org/failure/unauthorized-action",
        expectedLocation: "https://ethotechnics.org/triage",
      },
      {
        url: "https://ethotechnics.org/finite",
        expectedLocation: "https://ethotechnics.org/evals#finite",
      },
      {
        url: "https://ethotechnics.org/fast-path",
        expectedLocation: "https://ethotechnics.org/start#fast-path",
      },
      {
        url: "https://ethotechnics.org/syllabus",
        expectedLocation: "https://ethotechnics.org/mechanisms",
      },
      {
        url: "https://ethotechnics.org/standards/implementation-examples",
        expectedLocation: "https://ethotechnics.org/use-cases#contexts",
      },
      {
        url: "https://ethotechnics.org/use-cases/examples",
        expectedLocation: "https://ethotechnics.org/use-cases#contexts",
      },
      {
        url: "https://ethotechnics.org/standards/implementation-examples/loan-approval",
        expectedLocation:
          "https://ethotechnics.org/use-cases/examples/loan-approval",
      },
      {
        url: "https://ethotechnics.org/examples",
        expectedLocation: "https://ethotechnics.org/use-cases#contexts",
      },
      {
        url: "https://ethotechnics.org/examples/loan-approval",
        expectedLocation:
          "https://ethotechnics.org/use-cases/examples/loan-approval",
      },
      {
        url: "https://ethotechnics.org/exceptions",
        expectedLocation: "https://ethotechnics.org/standards/exceptions",
      },
      {
        url: "https://ethotechnics.org/anti-weaponization",
        expectedLocation:
          "https://ethotechnics.org/standards/anti-weaponization",
      },
      {
        url: "https://ethotechnics.org/standards/eu-ai-act",
        expectedLocation:
          "https://ethotechnics.org/standards/critiques/eu-ai-act",
      },
      {
        url: "https://ethotechnics.org/standards/iso-iec-42001",
        expectedLocation:
          "https://ethotechnics.org/standards/critiques/iso-iec-42001",
      },
      {
        url: "https://ethotechnics.org/validators/burden-modeler",
        expectedLocation: "https://ethotechnics.org/validators#journey-burden",
      },
      {
        url: "https://ethotechnics.org/validators/latency-audit",
        expectedLocation: "https://ethotechnics.org/validators#latency-audit",
      },
      {
        url: "https://ethotechnics.org/use-cases/examples/financial-fraud-detection",
        expectedLocation:
          "https://ethotechnics.org/use-cases/examples/automated-account-lock#standard",
      },
      {
        url: "https://ethotechnics.org/explainers/public-memory",
        expectedLocation: "https://ethotechnics.org/glossary#public-memory",
      },
      {
        url: "https://ethotechnics.org/incidents/appeals-backlog-trigger",
        expectedLocation:
          "https://ethotechnics.org/triage#appeals-backlog-trigger",
      },
      {
        url: "https://ethotechnics.org/standards/meta-critique",
        expectedLocation:
          "https://ethotechnics.org/standards#governance-by-control",
      },
      {
        url: "https://ethotechnics.org/standards/micro-diagram-language",
        expectedLocation: "https://ethotechnics.org/standards",
      },
      {
        url: "https://ethotechnics.org/agent-toolkit/prompt-packs",
        expectedLocation: "https://ethotechnics.org/archive/retired-tools",
      },
      {
        url: "https://ethotechnics.org/agent-toolkit/agent-contract",
        expectedLocation: "https://ethotechnics.org/archive/retired-tools",
      },
      {
        url: "https://ethotechnics.org/agent-toolkit/faq",
        expectedLocation: "https://ethotechnics.org/archive/retired-tools",
      },
      {
        url: "https://ethotechnics.org/delivery/intake",
        expectedLocation: "https://ethotechnics.org/method#delivery-intake",
      },
      {
        url: "https://ethotechnics.org/assurance/monitoring",
        expectedLocation:
          "https://ethotechnics.org/method#assurance-monitoring",
      },
      {
        url: "https://ethotechnics.org/governance/policy",
        expectedLocation: "https://ethotechnics.org/method#governance-policy",
      },
      {
        url: "https://ethotechnics.org/taxonomy/governance/oversight/audits",
        expectedLocation:
          "https://ethotechnics.org/method#governance-oversight-audits",
      },
      {
        url: "https://ethotechnics.org/navigator",
        expectedLocation: "https://ethotechnics.org/method#matrix",
      },
      {
        url: "https://ethotechnics.org/artifacts/reversal-sla-template",
        expectedLocation:
          "https://ethotechnics.org/artifacts#reversal-deadline-template",
      },
      {
        url: "https://ethotechnics.org/artifact/reversal-sla-template",
        expectedLocation:
          "https://ethotechnics.org/artifacts#reversal-deadline-template",
      },
      {
        url: "https://ethotechnics.org/artifacts/escalation-ladder-freeze-authority",
        expectedLocation:
          "https://ethotechnics.org/artifacts#halt-authority-table",
      },
      {
        url: "https://ethotechnics.org/artifacts/decision-record-template",
        expectedLocation:
          "https://ethotechnics.org/artifacts#decision-record-template",
      },
      {
        url: "https://ethotechnics.org/mechanisms/patterns/escalation-slas",
        expectedLocation:
          "https://ethotechnics.org/mechanisms/patterns/escalation-deadlines",
      },
      {
        url: "https://ethotechnics.org/glossary/reversal-sla",
        expectedLocation: "https://ethotechnics.org/glossary/reversal-deadline",
      },
      {
        url: "https://ethotechnics.org/diagnostics/llm-capacity-benchmark",
        expectedLocation: "https://ethotechnics.org/diagnostics",
      },
      {
        url: "https://ethotechnics.org/api/v/2026.01/glossary.json",
        expectedLocation: "https://ethotechnics.org/api/glossary.json",
      },
      // Agents probe the well-known path for the auth.md protocol; the file
      // itself lives at /auth.md.
      {
        url: "https://ethotechnics.org/.well-known/auth.md",
        expectedLocation: "https://ethotechnics.org/auth.md",
      },
      {
        url: "https://ethotechnics.org/start-here",
        expectedLocation: "https://ethotechnics.org/start",
      },
      {
        url: "https://ethotechnics.org/start-here/",
        expectedLocation: "https://ethotechnics.org/start",
      },
      {
        url: "https://ethotechnics.org/explainers/democratic-vs-coercive-governability",
        expectedLocation:
          "https://ethotechnics.org/research/theory/democratic-vs-coercive-governability",
      },
      {
        url: "https://ethotechnics.org/contact",
        expectedLocation: "https://ethotechnics.org/participate",
      },
      {
        url: "https://ethotechnics.org/library/",
        expectedLocation: "https://ethotechnics.org/mechanisms",
      },
      {
        url: "https://ethotechnics.org/library/validators-by-standard",
        expectedLocation: "https://ethotechnics.org/validators",
      },
      {
        url: "https://ethotechnics.org/library/patterns/kill-switch?tab=evidence",
        expectedLocation:
          "https://ethotechnics.org/mechanisms/patterns/kill-switch?tab=evidence",
      },
      // A trailing slash used to render the whole page a second time under a
      // second URL, each naming itself canonical.
      {
        url: "https://ethotechnics.org/standards/",
        expectedLocation: "https://ethotechnics.org/standards",
      },
      {
        url: "https://ethotechnics.org/glossary/stoppability/?from=nav",
        expectedLocation:
          "https://ethotechnics.org/glossary/stoppability?from=nav",
      },
      // One hop, not two, when a legacy path arrives with a slash as well.
      {
        url: "https://ethotechnics.org/delivery/intake/",
        expectedLocation: "https://ethotechnics.org/method#delivery-intake",
      },
    ];

    for (const { url, expectedLocation } of pathCases) {
      const request = new Request(url);
      const next = mock(() => Promise.resolve(new Response("next")));

      const response = await onRequest(
        { request, locals: {} as App.Locals } as APIContext,
        next,
      );

      if (!response) {
        throw new Error("Expected redirect response");
      }

      expect(response.status).toBe(301);
      expect(response.headers.get("Location")).toBe(expectedLocation);
      expect(next).not.toHaveBeenCalled();
    }
  });

  it("adds license and sitemap Link headers to HTML responses only", async () => {
    const request = new Request(
      "https://ethotechnics.org/glossary/stoppability",
    );
    const next = mock(() =>
      Promise.resolve(
        new Response("<html></html>", {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
      ),
    );

    const response = await onRequest(
      { request, locals: {} as App.Locals } as APIContext,
      next,
    );

    const link = response?.headers.get("Link");
    expect(link).toContain(
      '<https://creativecommons.org/licenses/by-sa/4.0/>; rel="license"',
    );
    expect(link).toContain('</sitemap.xml>; rel="sitemap"');
    expect(link).toContain('</.well-known/api-catalog>; rel="api-catalog"');
    expect(link).toContain('</api/openapi.json>; rel="service-desc"');
    expect(link).toContain('</api>; rel="service-doc"');

    const jsonResponse = await onRequest(
      { request, locals: {} as App.Locals } as APIContext,
      mock(() =>
        Promise.resolve(
          new Response("{}", {
            headers: { "Content-Type": "application/json" },
          }),
        ),
      ),
    );

    expect(jsonResponse?.headers.get("Link")).toBeNull();
  });

  it("redirects a taxonomy entry to its row on /method and passes an unknown slug through to 404", async () => {
    const known = [
      [
        "/taxonomy/experience/consent/revocation",
        "/method#experience-consent-revocation",
      ],
      ["/experience/recourse", "/method#experience-recourse"],
      // The page and its retired domains land on the practices table.
      ["/taxonomy", "/method#practices"],
      ["/taxonomy/dependence", "/method#practices"],
      ["/delivery", "/method#practices"],
    ];
    for (const [from, to] of known) {
      const request = new Request(`https://ethotechnics.org${from}`);
      const next = mock(() => Promise.resolve(new Response("next")));

      const response = await onRequest(
        { request, locals: {} as App.Locals } as APIContext,
        next,
      );

      expect(response?.status).toBe(301);
      expect(response?.headers.get("Location")).toBe(
        `https://ethotechnics.org${to}`,
      );
      expect(next).not.toHaveBeenCalled();
    }

    const unknown = [
      "/taxonomy/does-not-exist",
      "/taxonomy/experience/does-not-exist",
      "/experience/does-not-exist",
      "/governance/does-not-exist",
    ];
    for (const path of unknown) {
      const request = new Request(`https://ethotechnics.org${path}`);
      const next = mock(() =>
        Promise.resolve(new Response("not found", { status: 404 })),
      );

      const response = await onRequest(
        { request, locals: {} as App.Locals } as APIContext,
        next,
      );

      expect(response?.status).toBe(404);
      expect(response?.headers.get("Location")).toBeNull();
      expect(next).toHaveBeenCalledTimes(1);
    }
  });
});
