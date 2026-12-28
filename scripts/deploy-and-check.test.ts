import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import {
  BROKEN_LOOKS,
  DRILL_LINE,
  deployAndCheck,
  type Deps,
  MANIFEST_PATH,
  PAGE_CHECKS,
} from "./deploy-and-check";

const PAGE = (version: string) =>
  `<html><head><link rel="stylesheet" href="/_astro/${version}.css"></head>` +
  `<body><main><h1>Page</h1></main><script type="module" src="/_astro/${version}.js"></script></body></html>`;

type Answer = {
  status?: number;
  body?: string;
  headers?: Record<string, string>;
};
type Answers = Record<string, Answer | Error>;

type Options = {
  /** What a version answers at a path, where that differs from working. */
  answers?: { old?: Answers; new?: Answers };
  /** Overrides `answers` for the nth request to a path after the deploy. */
  nth?: (path: string, count: number) => Answer | Error | undefined;
  deploy?: (state: { live: string }) => number;
  rollback?: (state: { live: string }) => number;
  status?: (state: { live: string }) => { code: number; stdout: string };
  commits?: { old: string; new: string };
  drill?: boolean;
};

const site = (options: Options = {}) => {
  const state = { live: "old" };
  const commands: string[] = [];
  const lines: string[] = [];
  const counts = new Map<string, number>();
  const commits: Record<string, string> = options.commits ?? {
    old: "commit-old",
    new: "commit-new",
  };

  const working = (path: string): Answer => {
    if (path === MANIFEST_PATH) {
      return {
        body: JSON.stringify({ commit: commits[state.live] }),
        headers: { "content-type": "application/json" },
      };
    }
    const check = PAGE_CHECKS.find((entry) => entry.path === path);
    if (!check) return { body: "asset" };
    return {
      status: check.status,
      body:
        check.type === "text/html"
          ? PAGE(state.live)
          : `x ${check.includes.join(" ")}`,
      headers: { "content-type": `${check.type}; charset=utf-8` },
    };
  };

  const deps: Deps = {
    site: "https://site.example",
    commit: commits.new!,
    drill: options.drill ?? false,
    sleep: () => Promise.resolve(),
    log: (line) => lines.push(line),
    wrangler: (args) => {
      if (args[0] === "deployments") {
        return (
          options.status?.(state) ?? {
            code: 0,
            stdout: `notice\n${JSON.stringify({ versions: [{ version_id: state.live, percentage: 100 }] })}\n`,
          }
        );
      }
      commands.push(args.slice(0, 2).join(" "));
      if (args[0] === "deploy") {
        if (options.deploy) return { code: options.deploy(state), stdout: "" };
        state.live = "new";
      } else if (options.rollback) {
        return { code: options.rollback(state), stdout: "" };
      } else {
        state.live = args[1]!;
      }
      return { code: 0, stdout: "" };
    },
    fetch: (url) => {
      const path = new URL(url).pathname;
      let answer: Answer | Error | undefined;
      if (state.live === "new") {
        const count = (counts.get(path) ?? 0) + 1;
        counts.set(path, count);
        answer = options.nth?.(path, count);
      }
      answer ??=
        options.answers?.[state.live as "old" | "new"]?.[path] ?? undefined;
      if (answer instanceof Error) return Promise.reject(answer);
      const base = working(path);
      return Promise.resolve(
        new Response(answer?.body ?? base.body, {
          status: answer?.status ?? base.status ?? 200,
          headers: { ...base.headers, ...answer?.headers },
        }),
      );
    },
  };
  return { state, commands, lines, run: () => deployAndCheck(deps) };
};

const UNDONE = ["deploy", "rollback old"];

describe("deploy and check", () => {
  test("keeps a version whose pages work", async () => {
    const s = site();
    expect(await s.run()).toBe(0);
    expect(s.commands).toEqual(["deploy"]);
    expect(s.lines.at(-1)).toContain("9 of 9");
  });

  test.each<[string, string, Answer]>([
    ["a page answers 500", "/method", { status: 500 }],
    [
      "a page answers 200 with [object Object]",
      "/",
      { body: "[object Object]" },
    ],
    ["a page redirects", "/casebook", { status: 301 }],
    ["the readout lookup fails", "/readouts/release-check", { status: 500 }],
    ["a stylesheet is missing", "/_astro/new.css", { status: 404 }],
    ["a script is missing", "/_astro/new.js", { status: 404 }],
    ["the sitemap is empty", "/sitemap.xml", { body: "" }],
    ["the search index is missing", "/pagefind/pagefind.js", { status: 404 }],
    [
      "a page has the wrong type",
      "/glossary",
      { headers: { "content-type": "text/plain" } },
    ],
  ])("puts the last version back when %s", async (_name, path, answer) => {
    const s = site({ answers: { new: { [path]: answer } } });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(UNDONE);
    expect(s.state.live).toBe("old");
    expect(s.lines.at(-1)).toContain("old is live again and its pages work");
  });

  test("waits out a few bad answers", async () => {
    const s = site({
      nth: (path, count) =>
        path === "/" && count < BROKEN_LOOKS ? { status: 503 } : undefined,
    });
    expect(await s.run()).toBe(0);
    expect(s.commands).toEqual(["deploy"]);
  });

  test("leaves the new version up when a page keeps changing its answer", async () => {
    const s = site({
      nth: (path, count) =>
        path === "/" && count % 2 === 0 ? { status: 503 } : undefined,
    });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(["deploy"]);
    expect(s.state.live).toBe("new");
  });

  test("does not undo over a page that already failed", async () => {
    const down = { "/method": { status: 500 } };
    const s = site({ answers: { old: down, new: down } });
    expect(await s.run()).toBe(0);
    expect(s.commands).toEqual(["deploy"]);
  });

  test.each<[string, Answer | Error]>([
    ["a request gets no answer", new Error("getaddrinfo EAI_AGAIN")],
    [
      "Cloudflare asks for a challenge",
      { status: 403, headers: { "cf-mitigated": "challenge" } },
    ],
  ])("fails without an undo when %s", async (_name, answer) => {
    const s = site({ answers: { new: { "/": answer } } });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(["deploy"]);
    expect(s.lines.at(-1)).toContain("Nothing was put back");
  });

  test("fails when the site never names the new commit", async () => {
    const s = site({
      answers: { new: { [MANIFEST_PATH]: { body: '{"commit":"other"}' } } },
    });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(["deploy"]);
    expect(s.lines.at(-1)).toContain("does not say it serves");
  });

  test("still checks a second build of the same commit", async () => {
    const commits = { old: "same", new: "same" };
    const good = site({ commits });
    expect(await good.run()).toBe(0);
    const bad = site({ commits, answers: { new: { "/": { status: 500 } } } });
    expect(await bad.run()).toBe(1);
    expect(bad.commands).toEqual(UNDONE);
  });

  test("says so when no page can be checked", async () => {
    const blocked = Object.fromEntries(
      PAGE_CHECKS.map(({ path }) => [path, { status: 403 }]),
    );
    const s = site({ answers: { old: blocked, new: blocked } });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(["deploy"]);
    expect(s.lines.at(-1)).toContain("no page could be checked");
  });

  test("deploys nothing when it cannot read the live version", async () => {
    const s = site({ status: () => ({ code: 1, stdout: "" }) });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual([]);
  });

  test("reads the live version again when one read fails", async () => {
    let reads = 0;
    const s = site({
      status: (state) => ({
        code: (reads += 1) % 2 === 1 ? 1 : 0,
        stdout: JSON.stringify({
          versions: [{ version_id: state.live, percentage: 100 }],
        }),
      }),
    });
    expect(await s.run()).toBe(0);
    expect(s.commands).toEqual(["deploy"]);
  });

  test("puts nothing back when the deploy itself fails", async () => {
    const s = site({ deploy: () => 1 });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(["deploy"]);
    expect(s.lines.at(-1)).toContain("last version is still live");
  });

  test("checks the pages when wrangler fails after the version went live", async () => {
    const s = site({
      deploy: (state) => {
        state.live = "new";
        return 1;
      },
      answers: { new: { "/": { status: 500 } } },
    });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(UNDONE);
  });

  test("puts nothing back over a newer deploy", async () => {
    let reads = 0;
    const s = site({
      answers: { new: { "/": { status: 500 } } },
      status: (state) => {
        reads += 1;
        const version = reads > 2 ? "newer" : state.live;
        return {
          code: 0,
          stdout: JSON.stringify({
            versions: [{ version_id: version, percentage: 100 }],
          }),
        };
      },
    });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(["deploy"]);
    expect(s.lines.at(-1)).toContain("Another version went live");
  });

  test("says so when the undo fails", async () => {
    const s = site({
      answers: { new: { "/": { status: 500 } } },
      rollback: () => 1,
    });
    expect(await s.run()).toBe(1);
    expect(s.lines.at(-1)).toContain("Could not put version old back");
  });

  test("undoes a good version for a drill", async () => {
    const s = site({ drill: true });
    expect(await s.run()).toBe(1);
    expect(s.commands).toEqual(UNDONE);
    expect(DRILL_LINE.test("docs: x\n\nrelease-drill: yes\n")).toBe(true);
    expect(DRILL_LINE.test("docs: explain the release-drill: yes line")).toBe(
      false,
    );
  });
});

describe("checked addresses", () => {
  // A page removed or renamed without a change to PAGE_CHECKS would be undone
  // as broken. This fails first.
  test.each(
    PAGE_CHECKS.filter(({ path }) => !path.startsWith("/pagefind/")).map(
      ({ path }) => path,
    ),
  )("%s has a route", (path) => {
    const route =
      path === "/readouts/release-check"
        ? "/readouts/[id]"
        : path === "/"
          ? "/index"
          : path;
    expect(
      [`${route}.astro`, `${route}/index.astro`, `${route}.ts`].some((file) =>
        existsSync(`src/pages${file}`),
      ),
    ).toBe(true);
  });
});
