/**
 * Deploys the built site, opens its main pages, and puts the last version back
 * when the new one broke a page that worked before it. `bun run deploy` runs
 * this after the build, so Workers Builds does it on every merge to main.
 *
 *  1. Note which Worker version is live and which pages already fail.
 *  2. `wrangler deploy`.
 *  3. Look at the pages every few seconds. Two good looks in a row, with
 *     /deploy-manifest.json naming this commit, end the run.
 *  4. Four bad looks in a row put the version from step 1 back.
 *
 * Only a wrong answer counts as broken. A page that failed before the deploy, a
 * request that never got an answer, and a Cloudflare challenge do not cause an
 * undo: the old version would not fix any of them. If a newer deploy is live by
 * then, nothing is put back.
 *
 * The undo restores the Worker and its static files. It does not restore
 * readouts saved in KV or Worker secrets. After an undo the script exits 1, so
 * the commit's Workers Builds check turns red. The change is still on main.
 */

export type PageCheck = {
  path: string;
  /** Default 200. */
  status?: number;
  type: string;
  /** Text every working version has. Markup, not wording: copy changes. */
  includes: string[];
};

const html = (path: string, status = 200): PageCheck => ({
  path,
  status,
  type: "text/html",
  // A Worker without the streaming patch answers 200 with "[object Object]",
  // so the status alone does not show that a page works.
  includes: ["<main", "<h1", "</html>"],
});

/** Renaming one of these paths means changing it here in the same commit. */
export const PAGE_CHECKS: PageCheck[] = [
  html("/"),
  html("/method"),
  html("/casebook"),
  html("/standards"),
  html("/glossary"),
  html("/diagnostics"),
  // No readout has this ID. The Worker looks it up in KV and says so.
  html("/readouts/release-check", 404),
  { path: "/sitemap.xml", type: "application/xml", includes: ["<loc>"] },
  // The search page loads this file.
  { path: "/pagefind/pagefind.js", type: "text/javascript", includes: [] },
];

export const WRANGLER_CONFIG = "dist/server/wrangler.json";
export const MANIFEST_PATH = "/deploy-manifest.json";

/** In a merged commit's message, this line undoes a good deploy, as practice. */
export const DRILL_LINE = /^release-drill: yes$/im;

export const HEALTHY_LOOKS = 2;
export const BROKEN_LOOKS = 4;
const MAX_LOOKS = 18;
const LOOK_INTERVAL_MS = 10_000;
const REQUEST_TIMEOUT_MS = 20_000;

export type Deps = {
  site: string;
  /** The commit this build wrote to its deploy manifest. */
  commit: string;
  drill: boolean;
  /** Runs wrangler against the generated config. */
  wrangler: (args: string[]) => { code: number; stdout: string };
  fetch: (url: string, init?: RequestInit) => Promise<Response>;
  sleep: (ms: number) => Promise<void>;
  log: (line: string) => void;
};

/** `broken`: the site gave a wrong answer. `unknown`: it could not be asked. */
type Problem = { kind: "broken" | "unknown"; detail: string };
type Problems = Map<string, Problem>;

const message = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const request = (deps: Deps, path: string): Promise<Response> => {
  const url = new URL(path, deps.site);
  // Asset names carry a hash; everything else must not come from a cache.
  if (!path.startsWith("/_astro/")) {
    url.searchParams.set("release-check", String(Date.now()));
  }
  return deps.fetch(url.toString(), {
    redirect: "manual",
    headers: {
      "Cache-Control": "no-cache",
      "User-Agent": "EthotechnicsReleaseCheck/1.0",
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
};

const isChallenge = (response: Response): boolean =>
  response.headers.get("cf-mitigated")?.toLowerCase() === "challenge";

type Assets = Map<string, Promise<Problem | null>>;

const checkAsset = async (
  deps: Deps,
  path: string,
): Promise<Problem | null> => {
  let response: Response;
  try {
    response = await request(deps, path);
  } catch (error) {
    return { kind: "unknown", detail: `${path}: ${message(error)}` };
  }
  await response.body?.cancel();
  if (response.ok) return null;
  return {
    kind: isChallenge(response) ? "unknown" : "broken",
    detail: `${path} answered ${response.status}`,
  };
};

const checkPage = async (
  deps: Deps,
  check: PageCheck,
  assets: Assets,
): Promise<Problem | null> => {
  let response: Response;
  try {
    response = await request(deps, check.path);
  } catch (error) {
    return { kind: "unknown", detail: message(error) };
  }

  if (isChallenge(response)) {
    await response.body?.cancel();
    return { kind: "unknown", detail: "Cloudflare asked for a challenge" };
  }

  const broken = (detail: string): Problem => ({ kind: "broken", detail });
  let body: string;
  try {
    body = await response.text();
  } catch (error) {
    return broken(`the answer stopped partway: ${message(error)}`);
  }

  const status = check.status ?? 200;
  if (response.status !== status) {
    return broken(`answered ${response.status}, not ${status}`);
  }
  const type = response.headers.get("content-type") ?? "none";
  if (!type.startsWith(check.type)) return broken(`content type ${type}`);
  if (body.trim() === "") return broken("the answer is empty");
  const missing = check.includes.find((text) => !body.includes(text));
  if (missing) return broken(`no ${missing} in the answer`);

  // The page's own styles and scripts. Pages share most of them, so each file
  // is requested once per look.
  const files = new Set(
    [...body.matchAll(/"(\/_astro\/[^"]+\.(?:css|js))"/g)].map(
      (match) => match[1]!,
    ),
  );
  const results = await Promise.all(
    [...files].map((file) => {
      const asked = assets.get(file) ?? checkAsset(deps, file);
      assets.set(file, asked);
      return asked;
    }),
  );
  return (
    results.find((result) => result?.kind === "broken") ??
    results.find((result) => result !== null) ??
    null
  );
};

/** One request to each page. Only pages with a problem are in the result. */
export const lookAtPages = async (
  deps: Deps,
  checks: PageCheck[],
): Promise<Problems> => {
  const assets: Assets = new Map();
  const problems: Problems = new Map();
  await Promise.all(
    checks.map(async (check) => {
      const problem = await checkPage(deps, check, assets);
      if (problem) problems.set(check.path, problem);
    }),
  );
  return problems;
};

/** The commit the live site says it serves, or null when it does not say. */
const servedCommit = async (deps: Deps): Promise<string | null> => {
  try {
    const response = await request(deps, MANIFEST_PATH);
    const manifest: unknown = await response.json();
    return typeof manifest === "object" &&
      manifest !== null &&
      "commit" in manifest &&
      typeof manifest.commit === "string"
      ? manifest.commit
      : null;
  } catch {
    return null;
  }
};

const readLiveVersion = (deps: Deps): string | null => {
  const { code, stdout } = deps.wrangler(["deployments", "status", "--json"]);
  if (code !== 0) return null;
  try {
    const { versions } = JSON.parse(
      stdout.slice(stdout.indexOf("{"), stdout.lastIndexOf("}") + 1),
    ) as { versions: { version_id: string; percentage: number }[] };
    return (
      [...versions].sort((a, b) => b.percentage - a.percentage)[0]
        ?.version_id ?? null
    );
  } catch {
    return null;
  }
};

/** The version with the most traffic, or null when wrangler cannot say. */
const liveVersion = async (deps: Deps): Promise<string | null> => {
  let version = readLiveVersion(deps);
  for (let attempt = 2; attempt <= 3 && version === null; attempt += 1) {
    await deps.sleep(LOOK_INTERVAL_MS / 2);
    version = readLiveVersion(deps);
  }
  return version;
};

const list = (problems: Problems): string =>
  [...problems].map(([path, { detail }]) => `  ${path}: ${detail}`).join("\n");

const only = (problems: Problems, kind: Problem["kind"]): Problems =>
  new Map([...problems].filter(([, problem]) => problem.kind === kind));

/** Pages that fail on every one of three looks before the deploy. */
const failingBefore = async (deps: Deps): Promise<Problems> => {
  let problems = await lookAtPages(deps, PAGE_CHECKS);
  for (let look = 2; look <= 3 && problems.size > 0; look += 1) {
    await deps.sleep(LOOK_INTERVAL_MS / 2);
    problems = await lookAtPages(
      deps,
      PAGE_CHECKS.filter(({ path }) => problems.has(path)),
    );
  }
  return problems;
};

const undo = async (
  deps: Deps,
  { from, to, checks }: { from: string; to: string; checks: PageCheck[] },
): Promise<void> => {
  const { log } = deps;
  const live = await liveVersion(deps);
  if (live === null) {
    log(
      "Could not read which version is live, so nothing was put back. Use the Deployments tab of the et3 Worker in Cloudflare.",
    );
    return;
  }
  if (live !== from) {
    log("Another version went live since then, so nothing was put back.");
    return;
  }

  deps.wrangler(["rollback", to, "--yes", "--message", "Release check failed"]);
  if ((await liveVersion(deps)) !== to) {
    log(
      `Could not put version ${to} back. Use the Deployments tab of the et3 Worker in Cloudflare.`,
    );
    return;
  }

  let problems: Problems = new Map();
  for (let look = 1; look <= BROKEN_LOOKS; look += 1) {
    await deps.sleep(LOOK_INTERVAL_MS);
    problems = await lookAtPages(deps, checks);
    if (problems.size === 0) break;
  }
  log(
    problems.size === 0
      ? `Version ${to} is live again and its pages work. The change is still on main and needs a fix or a revert.`
      : `Version ${to} is live again, but these pages still fail:\n${list(problems)}`,
  );
};

/** Returns the exit code for the build. */
export const deployAndCheck = async (deps: Deps): Promise<number> => {
  const { log } = deps;

  const before = await liveVersion(deps);
  if (!before) {
    log(
      "Could not read which version is live, so there would be nothing to go back to. Nothing was deployed.",
    );
    return 1;
  }
  const already = await failingBefore(deps);
  const checks = PAGE_CHECKS.filter(({ path }) => !already.has(path));
  if (already.size > 0) {
    log(
      `These pages fail from here before the deploy, so they are not checked after it:\n${list(already)}`,
    );
  }
  // A second build of the same commit: the manifest cannot tell the two apart.
  const sameCommit = (await servedCommit(deps)) === deps.commit;

  const deployed = deps.wrangler(["deploy"]);
  const after = await liveVersion(deps);
  if (!after) {
    log(
      "Could not read which version is live after the deploy, so the pages were not checked. Open the site and look.",
    );
    return 1;
  }
  if (after === before) {
    log(
      deployed.code === 0
        ? "Wrangler reported a deploy, but the live version did not change. Look at the Deployments tab of the et3 Worker in Cloudflare."
        : "The deploy failed. The last version is still live.",
    );
    return 1;
  }
  if (checks.length === 0) {
    log(
      "The new version is live, but no page could be checked from here. Open the site and look.",
    );
    return 1;
  }

  let healthy = 0;
  let broken = 0;
  let served = false;
  let problems: Problems = new Map();
  // With nothing to tell the versions apart, ask for more good looks instead.
  const enough = sameCommit ? BROKEN_LOOKS : HEALTHY_LOOKS;
  for (
    let look = 1;
    look <= MAX_LOOKS && healthy < enough && broken < BROKEN_LOOKS;
    look += 1
  ) {
    await deps.sleep(LOOK_INTERVAL_MS);
    problems = await lookAtPages(deps, checks);
    served = (await servedCommit(deps)) === deps.commit;
    broken = only(problems, "broken").size > 0 ? broken + 1 : 0;
    healthy = problems.size === 0 && served ? healthy + 1 : 0;
  }

  if (broken >= BROKEN_LOOKS) {
    log(`The new version broke these pages:\n${list(problems)}`);
    await undo(deps, { from: after, to: before, checks });
    return 1;
  }
  if (healthy < enough) {
    log(
      problems.size > 0
        ? `The new version is live, but these pages did not give a steady answer:\n${list(problems)}\nNothing was put back. Open the site and look.`
        : `The pages work, but the site ${served ? "only just started to serve" : "does not say it serves"} commit ${deps.commit}. Nothing was put back. Open ${MANIFEST_PATH} and look.`,
    );
    return 1;
  }

  log(
    `The new version is live and ${checks.length} of ${PAGE_CHECKS.length} checked addresses work.`,
  );
  if (deps.drill) {
    log("This commit asks to practice an undo.");
    await undo(deps, { from: after, to: before, checks });
    return 1;
  }
  return deployed.code;
};

const run = (command: string[]): { code: number; stdout: string } => {
  const result = Bun.spawnSync(command, {
    stdin: "ignore",
    stdout: "pipe",
    stderr: "inherit",
  });
  return { code: result.exitCode ?? 1, stdout: result.stdout.toString() };
};

if (import.meta.main) {
  const { commit } = (await Bun.file(`dist/client${MANIFEST_PATH}`).json()) as {
    commit: string;
  };

  process.exitCode = await deployAndCheck({
    site: process.argv[2] ?? "https://ethotechnics.org",
    commit,
    drill: DRILL_LINE.test(run(["git", "log", "-1", "--format=%B"]).stdout),
    wrangler: (args) => {
      const result = run([
        "bunx",
        "wrangler",
        ...args,
        "--config",
        WRANGLER_CONFIG,
      ]);
      if (!args.includes("--json")) process.stdout.write(result.stdout);
      return result;
    },
    fetch,
    sleep: (ms) => Bun.sleep(ms),
    log: (line) => process.stdout.write(`${line}\n`),
  });
}
