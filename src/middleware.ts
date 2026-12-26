import type { MiddlewareHandler } from "astro";

import { failureStates } from "./content/project-site";
import { taxonomyAnchor, taxonomyEntries } from "./content/taxonomy";
import retiredGlossaryEntries from "./data/glossary-retired.json" with { type: "json" };
import { resolveEnv } from "./utils/cloudflare-env";
import {
  recordRetrieval,
  type RetrievalEnv,
} from "./utils/retrieval-telemetry";

const TAXONOMY_SLUGS = new Set(taxonomyEntries.map((entry) => entry.slug));
// The six domains the practices were filed under before they were filed by
// safeguard. Their old addresses land on the practices table.
const RETIRED_TAXONOMY_DOMAINS = new Set([
  "governance",
  "delivery",
  "assurance",
  "experience",
  "authority",
  "dependence",
]);
const FAILURE_SLUGS = new Set(failureStates.map((state) => state.slug));

// ethotechnics.com redirects live in the et repo's redirect Worker, not here.

// www.ethotechnics.org is a second name for the same site. Once its DNS record
// points at this Worker, it answers with a permanent redirect to the apex
// rather than serving a duplicate copy.
const WWW_ORG_HOST_RE = /^www\.ethotechnics\.org$/i;

const REDIRECT_MAP: Record<string, string> = {
  "/glossary/contestability-guarantee": "/glossary/contestability",
  // A promise to a person is a deadline, not an SLA (house vocabulary).
  "/glossary/reversal-sla": "/glossary/reversal-deadline",
  "/glossary/structural-corrigibility": "/glossary/exception-learning",
  "/glossary/human-override-lanes":
    "/mechanisms/patterns/intervention-specification",
  "/glossary/utility-expiry": "/glossary/binding-clock",
  "/glossary/moral-drift-control": "/standards/std-08-delegation",
  "/glossary/distributed-accountability-protocols": "/glossary/authority-grant",
  "/glossary/ethotechnic-failure-taxonomy": "/glossary?section=failure-modes",
  "/glossary/boundary-of-acceptable-harm":
    "/standards/std-06-human-impact-safety-case",
  "/glossary/decision-debt-ledger": "/glossary/correction-capacity",
  "/glossary/moral-feature-gating": "/mechanisms/patterns/admission-gate",
  // In November 2026 the glossary kept the 42 terms the standards, the method,
  // and the measures use, one entry for each thing. The other 355 entries
  // were retired; each lands on the entry, explainer, mechanism, or essay
  // that now covers it. The table is src/data/glossary-retired.json.
  ...Object.fromEntries(
    Object.entries(retiredGlossaryEntries).map(([slug, target]) => [
      `/glossary/${slug}`,
      target,
    ]),
  ),
  "/glossary/pathways-to-restitution":
    "/research/scholarly-crossings#corrigibility-ladder",

  "/start-here": "/start",
  // Seven pages competed to be where a reader begins. Two remain: /method says
  // what this is, /start asks what you should do. The lenses and the four-step
  // sequence that lived on /how-it-works are sections of /method now.
  "/how-it-works": "/method",
  "/quick-start": "/start",
  // Three vocabularies answered "who are you": /start said engineer, /quick-start
  // said engineers, /adopt said build — and nothing linked to /adopt at all.
  // src/content/roles.ts is the union, deduplicated by who the reader actually
  // is. Every path that used to address an audience lands on that audience's
  // one page; roles.ts lists them as formerPaths and a test holds this map to
  // it.
  "/quick-start/engineers": "/roles/engineering",
  "/quick-start/policy-makers": "/roles/policy",
  "/quick-start/designers": "/roles/design",
  "/quick-start/researchers": "/roles/research",
  "/adopt": "/start",
  "/adopt/build": "/roles/engineering",
  "/adopt/ops": "/roles/operations",
  "/adopt/policy": "/roles/policy",
  "/roles": "/start",
  // /governance used to redirect here: the process page lived under
  // /institute/governance. The process page now sits at /governance itself.
  // The practice taxonomy is a section of /method, filed by safeguard. Its
  // six domains are gone; Experience was the last one with a top-level page.
  "/taxonomy": "/method#practices",
  "/experience": "/method#practices",
  // One noun for the artifact family. The index was plural and the detail
  // pages singular, which is the only family on the site split that way.
  "/artifact": "/artifacts",
  // The appeals playbook was renamed for the act it handles: a challenge.
  // An appeal is one formal route among several.
  "/artifacts/contestability-appeals-playbook": "/artifacts#challenge-playbook",
  "/artifact/contestability-appeals-playbook": "/artifacts#challenge-playbook",
  // The checklist asks whether a decision can be challenged and how; it
  // does not engage the contestability literature, so it no longer uses its
  // name.
  "/explainers/contestability-checklist": "/explainers/challenge-checklist",
  // Two templates renamed to the house vocabulary: a promise to a person is a
  // deadline, not an SLA, and stopping a system for everyone is a halt, not a
  // freeze. The old detail paths land on the renamed anchors.
  "/artifacts/reversal-sla-template": "/artifacts#reversal-deadline-template",
  "/artifact/reversal-sla-template": "/artifacts#reversal-deadline-template",
  "/artifacts/escalation-ladder-freeze-authority":
    "/artifacts#halt-authority-table",
  "/artifact/escalation-ladder-freeze-authority":
    "/artifacts#halt-authority-table",
  // Two calculators that were their own top-level noun. They take numbers and
  // report a score, which is what the other instruments do.
  "/tools": "/diagnostics",
  "/tools/burden-budget-worksheet": "/diagnostics/burden-budget-worksheet",
  "/tools/governance-gap-score": "/diagnostics/delegation-audit",
  // "Applications" was a third noun for operating patterns, which
  // /mechanisms/patterns already carries — kill switches, appeal paths,
  // progressive consent. Its index pointed mostly at explainers; its one page
  // of its own moved rather than being dropped.
  "/applications": "/mechanisms",
  "/applications/moral-circuit-breakers":
    "/mechanisms/patterns/halt-tier-register",
  "/diy-packs": "/archive/retired-tools",
  "/bundles": "/archive/retired-tools",
  "/bundles/diagnostic-export-kit": "/archive/retired-tools",
  "/bundles/procurement-clause-pack": "/archive/retired-tools",
  "/bindings": "/archive/retired-tools",
  "/incompatible": "/method#incompatible",
  "/failure": "/triage",
  "/finite": "/evals#finite",
  "/fast-path": "/start#fast-path",
  "/syllabus": "/mechanisms",
  // Two clause sets that lived as top-level routes. Each is citable by ID like a
  // register entry — the exception classes and AW-01 to AW-04 — but neither had
  // a nav path; only pages that reference them linked in. They are annexes of
  // the standards register, so that is where they live now.
  "/exceptions": "/standards/exceptions",
  "/anti-weaponization": "/standards/anti-weaponization",
  // The framework critiques were five standalone pages beside the register,
  // which put crosswalk material in three places: them, the control briefs
  // under /standards/crosswalk/, and the panels the standards index repeated.
  // They live under one namespace now, beside the briefs, and the index
  // points at the crosswalk hub instead of restating it.
  "/standards/eu-ai-act": "/standards/critiques/eu-ai-act",
  "/standards/nist-ai-rmf": "/standards/critiques/nist-ai-rmf",
  "/standards/oecd-ai-principles": "/standards/critiques/oecd-ai-principles",
  "/standards/corporate-responsible-ai":
    "/standards/critiques/corporate-responsible-ai",
  "/standards/iso-iec-42001": "/standards/critiques/iso-iec-42001",
  // Two tools answered to "Burden Modeler" at the same slug in two sections:
  // /diagnostics/burden-modeler rates the workload a system creates for the
  // staff that run it, and VAL-01 at /validators scored the time a journey
  // takes the person it decides about. VAL-01 keeps its ID and is now the
  // Journey burden check at its own slug.
  "/validators/burden-modeler": "/validators#journey-burden",
  // Each validator was a page: a three-input form and one sentence, beside a
  // register table that already described it. The forms run on /validators.
  "/validators/journey-burden": "/validators#journey-burden",
  "/validators/risk-radar": "/validators#risk-radar",
  "/validators/latency-audit": "/validators#latency-audit",
  // The three composite scenarios were pages of about 215 words, a third of
  // it the frame they shared, then sections of /incidents. They are the
  // worked examples on /triage, each beside the failure it works through.
  "/incidents": "/triage#worked-examples",
  "/incidents/appeals-backlog-trigger": "/triage#appeals-backlog-trigger",
  "/incidents/model-override-visibility": "/triage#model-override-visibility",
  "/incidents/appeal-remedy-mismatch": "/triage#appeal-remedy-mismatch",
  // What the tools can check answered the measurement tiers' question from
  // the other end, and sits on that page now.
  "/evals/coverage": "/measurement-tiers#coverage",
  // The fraud-detection comparison covered the decision the account-lock
  // example traces, at lower resolution. Its own material opens that page.
  // The drift log's job was the glossary's: stable definitions to cite.
  "/explainers/public-memory": "/glossary#public-memory",
  "/use-cases/examples/financial-fraud-detection":
    "/use-cases/examples/automated-account-lock#standard",
  "/standards/implementation-examples": "/use-cases#contexts",
  // The worked-examples index listed the pages /use-cases already links,
  // context by context. The examples stay at /use-cases/examples/<slug>.
  "/use-cases/examples": "/use-cases#contexts",
  "/examples": "/use-cases#contexts",
  "/standards/meta-critique": "/standards#governance-by-control",
  "/standards/micro-diagram-language": "/standards",
  "/agent-toolkit/prompt-packs": "/archive/retired-tools",
  "/agent-toolkit/quick-answers": "/archive/retired-tools",
  "/agent-toolkit/faq": "/archive/retired-tools",
  "/agent-toolkit/teaching-flows": "/archive/retired-tools",
  "/agent-toolkit/agent-contract": "/archive/retired-tools",
  "/diagnostics/llm-capacity-benchmark": "/diagnostics",
  "/diagnostics/escalation-coverage-planner": "/diagnostics",
  "/diagnostics/evidence-pack-readiness": "/diagnostics",
  "/explainers/democratic-vs-coercive-governability":
    "/research/theory/democratic-vs-coercive-governability",
  // Two intake paths that predate /participate, kept for old inbound links.
  "/contact": "/participate",
  "/intake": "/participate",
  // /library was the mechanisms catalog's previous name. Its subpages moved
  // with it, except the diagnostics and validator views, which had already
  // become their own sections. These lived as one-line redirect pages under
  // src/pages/library until the sitemap, which lists every page file, listed
  // them too; a redirect is not a page.
  "/library": "/mechanisms",
  "/library/cite": "/mechanisms/cite",
  "/library/diagnostics": "/diagnostics",
  "/library/mechanisms-by-domain": "/mechanisms",
  "/library/validators-by-standard": "/validators",
  // The two "by-X" views re-cut a list the parent already shows whole: the
  // domain view carried a quarter of the mechanisms page's content and the
  // standard view a third of the validators page's, each reachable by one
  // link. Retired to the parent, which is where both links pointed anyway.
  "/mechanisms/by-domain": "/mechanisms",
  "/validators/by-standard": "/validators",
  // /institute/team promised "named stewards" four times over and named
  // nobody: four role titles and no people behind them. The page that does
  // carry stewardship — owners against decisions — is the governance process.
  "/institute/team": "/governance",
  // The old /institute hub listed programs, stewards, and a publishing
  // pipeline that the governance log records never existed. What remained
  // true, how the open work differs from commissioned work on it, is on
  // /about. The two pages that survived the hub move to top-level paths.
  "/institute": "/about",
  "/institute/governance": "/governance",
  // "How Studio fits" explained the Studio, the commissioned practice at
  // ethotechnics.com. The Studio was retired in October 2026 and Kanav Jain
  // takes the same work under his own name; the page now sits at a path that
  // names what it covers.
  "/institute/how-studio-fits": "/commissioned-work",
  "/institute/commissioned-work": "/commissioned-work",
  "/agent-toolkit": "/archive/retired-tools",
  "/agent-toolkit/ethotechnics-agent-prompt-pack-v1.0.0.md":
    "/archive/retired-tools/ethotechnics-agent-prompt-pack-v1.0.0.md",
  "/agent-toolkit/ethotechnics-agent-prompt-pack-v1.1.0.md":
    "/archive/retired-tools/ethotechnics-agent-prompt-pack-v1.1.0.md",
  // Five diagnostics were retired in September 2026. A regex auditor over a
  // system prompt cannot tell whether the surrounding institution can correct
  // a decision, and it read as a second opinion next to the delegation audit,
  // which asks that question directly. Capacity planning and maintenance
  // scheduling are ordinary operational planning. The seven-question
  // governance score duplicated the delegation audit on weaker evidence.
  // Each answers to the tool that now holds the question.
  "/diagnostics/system-auditor": "/diagnostics/delegation-audit",
  "/diagnostics/governance-gap-score": "/diagnostics/delegation-audit",
  "/diagnostics/capacity-forecaster": "/diagnostics",
  "/diagnostics/maintenance-simulator": "/diagnostics",
  "/diagnostics/maintenance-debt-calculator": "/diagnostics",
  // The Ethics Audit Scorecard was retired on 1 October 2026. Its six
  // dimensions (transparency, fairness, privacy, sustainability and two more)
  // were a general ethics checklist, not the six safeguards, and the
  // diagnostics page described it as scoring the framework's own criteria.
  // The self-test asks one question per safeguard.
  "/audit": "/#self-test",
  // Three research pages retired on 1 October 2026. The agenda studied a
  // different question from /research ("protected pauses", "stewardship
  // windows") and promised partner studies nobody ran. CH-01 described a
  // program Ethotechnics "convenes" and pointed to glossary entries that do
  // not exist. Bridge artifacts repeated a section of /research.
  "/research/agenda": "/research#agenda",
  "/research/temporal-governance-studies": "/research/theory",
  "/research/bridge-artifacts": "/research#bridge-artifacts",
  // The concept navigator was retired on 6 October 2026. It redrew the four
  // diagrams /method already shows; its one unique piece, the safeguard
  // matrix, now sits on /method.
  "/navigator": "/method#matrix",
  // Two mechanism pages that repeated catalog entries. The MEC-04 sheet
  // repeated the hard-clock pattern and offered a "facilitation script" PDF
  // that held only a title line. Moral circuit breakers repeated MEC-05 and
  // MEC-21 under an older name.
  "/mechanisms/mec-04-hard-clock": "/mechanisms/patterns/hard-clock",
  "/mechanisms/moral-circuit-breakers":
    "/mechanisms/patterns/halt-tier-register",
  // MEC-11 promises a person an answer by a date: a deadline, not an SLA.
  "/mechanisms/patterns/escalation-slas":
    "/mechanisms/patterns/escalation-deadlines",
  "/library/patterns/escalation-slas":
    "/mechanisms/patterns/escalation-deadlines",
  // Two folders with one page each and no index of their own. Their parent
  // paths land on that page rather than 404.
  "/security": "/security/vulnerability-disclosure",
  "/archive": "/archive/retired-tools",
  // The agent-access declaration is published at /auth.md, the location the
  // auth.md protocol names; agents also probe the well-known path.
  "/.well-known/auth.md": "/auth.md",
};

const resolveLegacyPathRedirect = (url: URL): string | null => {
  const normalizedPath = url.pathname.replace(/\/+$/, "") || "/";

  if (REDIRECT_MAP[normalizedPath]) {
    const target = new URL(REDIRECT_MAP[normalizedPath], url.origin);
    // A target may carry its own query (a glossary section filter); the
    // request's query replaces it only when there is one.
    if (url.search) target.search = url.search;
    return target.toString();
  }

  // Glossary entries used to live at /glossary/entries/<slug>, with a page
  // per operational test beneath each. A test page was about 410 words, of
  // which roughly 40 were not already on the entry, so the 213 pages were
  // retired. Search engines still list those URLs (/overview, /status). They
  // land on the entry in one hop, and a renamed entry on its new home.
  const legacyGlossary = /^\/glossary\/entries\/([^/]+)/.exec(normalizedPath);
  if (legacyGlossary) {
    const entryPath = `/glossary/${legacyGlossary[1]}`;
    const target = new URL(REDIRECT_MAP[entryPath] ?? entryPath, url.origin);
    target.search = url.search;
    return target.toString();
  }

  // Taxonomy entries. Each one had its own page under /taxonomy, and four
  // domains had a top-level mirror; then each was an anchor on /taxonomy.
  // The practices are now rows on /method, under the same anchors, and a
  // retired domain lands on the table. A slug that names neither 404s, as
  // its page did: redirected, it would land on /method with nothing to say
  // the entry does not exist.
  const taxonomySlug = normalizedPath.startsWith("/taxonomy/")
    ? normalizedPath.slice("/taxonomy/".length)
    : /^\/(?:delivery|assurance|experience)(?:\/|$)|^\/governance\//.test(
          normalizedPath,
        )
      ? normalizedPath.slice(1)
      : null;
  if (
    taxonomySlug &&
    (TAXONOMY_SLUGS.has(taxonomySlug) ||
      RETIRED_TAXONOMY_DOMAINS.has(taxonomySlug))
  ) {
    const anchor = TAXONOMY_SLUGS.has(taxonomySlug)
      ? taxonomyAnchor(taxonomySlug)
      : "practices";
    const target = new URL(`/method#${anchor}`, url.origin);
    target.search = url.search;
    return target.toString();
  }

  // Pattern pages moved with the rest of the catalog from /library.
  if (normalizedPath.startsWith("/library/patterns/")) {
    const target = new URL(
      normalizedPath.replace(/^\/library\/patterns/, "/mechanisms/patterns"),
      url.origin,
    );
    target.search = url.search;
    return target.toString();
  }
  // Artifact detail pages. The singular /artifact/ prefix was the other half
  // of a split family; the plural pages repeated the /artifacts card and
  // added the steps and template. Each artifact is now an anchor there.
  const artifactMatch = /^\/artifacts?\/([^/]+)$/.exec(normalizedPath);
  if (artifactMatch) {
    const target = new URL(`/artifacts#${artifactMatch[1]}`, url.origin);
    target.search = url.search;
    return target.toString();
  }

  // Failure triage. /failure was renamed /triage, and each failure state was
  // then a page at /triage/<slug>. The seven shared most of their text, so
  // each is a section of /triage now. Both prefixes go straight to the
  // section; a slug that names no failure state goes to the page, where the
  // old prefix rewrite sent /failure/<anything> to a 404.
  const failureMatch = /^\/(?:failure|triage)\/([^/]+)$/.exec(normalizedPath);
  if (failureMatch || normalizedPath === "/failure") {
    const slug = failureMatch?.[1];
    const target = new URL(
      slug && FAILURE_SLUGS.has(slug) ? `/triage#${slug}` : "/triage",
      url.origin,
    );
    target.search = url.search;
    return target.toString();
  }

  // Implementation examples consolidated under /use-cases/examples
  if (normalizedPath.startsWith("/standards/implementation-examples/")) {
    const target = new URL(
      normalizedPath.replace(
        /^\/standards\/implementation-examples/,
        "/use-cases/examples",
      ),
      url.origin,
    );
    target.search = url.search;
    return target.toString();
  }

  // Worked examples lived at the top level, where their index had no nav path
  // and a reader who landed on one met no standard and no tool. Every example
  // already belonged to exactly one use-case context or boundary, so the pages
  // hang off /use-cases, one level below the registry that claims them.
  if (normalizedPath.startsWith("/examples/")) {
    const target = new URL(
      normalizedPath.replace(/^\/examples/, "/use-cases/examples"),
      url.origin,
    );
    target.search = url.search;
    return target.toString();
  }

  // Legacy versioned API snapshots
  if (normalizedPath.startsWith("/api/v/")) {
    const stripped = normalizedPath.replace(/^\/api\/v\/[^/]+/, "/api");
    const targetPath = stripped === "/api" ? "/api" : stripped;
    const target = new URL(targetPath, url.origin);
    target.search = url.search;
    return target.toString();
  }

  // Every page answered to two URLs: one with a trailing slash and one without,
  // each rendering in full and each naming itself canonical. Whichever form an
  // inbound link happens to use, the reader and the index land on the same one.
  if (normalizedPath !== url.pathname) {
    const target = new URL(normalizedPath, url.origin);
    target.search = url.search;
    return target.toString();
  }

  return null;
};

const applySecurityHeaders = (response: Response): Response => {
  const securityHeaders: Record<string, string> = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Permissions-Policy":
      "camera=(), geolocation=(), microphone=(), payment=()",
  };

  try {
    for (const [name, value] of Object.entries(securityHeaders)) {
      response.headers.set(name, value);
    }

    return response;
  } catch {
    return response;
  }
};

// Link headers tell an automated reader, on the response it already fetched,
// where the license, the sitemap, and the read API live. The license URL is the
// same deed the site footer publishes; the sitemap pointer mirrors the
// robots.txt Sitemap line for clients that never fetch robots.txt. The API
// relations (RFC 9727) point to the catalog, the OpenAPI description, and the
// /api reference page.
const applyDiscoveryLinkHeader = (response: Response): Response => {
  const contentType = response.headers.get("Content-Type");
  if (!contentType?.startsWith("text/html")) return response;

  try {
    response.headers.set(
      "Link",
      [
        '<https://creativecommons.org/licenses/by-sa/4.0/>; rel="license"',
        '</sitemap.xml>; rel="sitemap"',
        '</.well-known/api-catalog>; rel="api-catalog"',
        '</api/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
        '</api>; rel="service-doc"; type="text/html"',
      ].join(", "),
    );
    return response;
  } catch {
    return response;
  }
};

export const onRequest: MiddlewareHandler = async (context, next) => {
  const host = context.request.headers.get("host") ?? "";

  if (host && WWW_ORG_HOST_RE.test(host)) {
    const url = new URL(context.request.url);
    url.hostname = "ethotechnics.org";
    url.host = "ethotechnics.org";

    const redirect = new Response(null, {
      status: 301,
      headers: { Location: url.toString() },
    });

    return applySecurityHeaders(redirect);
  }

  const url = new URL(context.request.url);
  const pathRedirect = resolveLegacyPathRedirect(url);
  if (pathRedirect) {
    const redirect = new Response(null, {
      status: 301,
      headers: { Location: pathRedirect },
    });
    return applySecurityHeaders(redirect);
  }

  const response = await next();
  if (response) {
    const env = await resolveEnv<RetrievalEnv>(context.locals);
    recordRetrieval(env, context.request, url.pathname, response.status);
  }
  return response
    ? applySecurityHeaders(applyDiscoveryLinkHeader(response))
    : response;
};
