import { describe, expect, it } from "bun:test";
import { WRANGLER_CONFIG } from "../scripts/deploy-and-check";

const loadAstroConfig = async () => {
  const configModule = await import(
    new URL("../astro.config.mjs", import.meta.url).href
  );

  return configModule.default as {
    site?: string;
    output?: string;
  };
};

describe("deployment configuration", () => {
  it("pins the canonical site URL and server output", async () => {
    const config = await loadAstroConfig();

    expect(config.site).toBe("https://ethotechnics.org");
    expect(config.output).toBe("server");
  }, 15000);

  it("has the expected Worker name and no legacy entrypoint", async () => {
    const wranglerText = await Bun.file("wrangler.toml").text();
    const wranglerConfig = Bun.TOML.parse(wranglerText) as {
      main?: string;
      name?: string;
    };

    // @astrojs/cloudflare v13 + @cloudflare/vite-plugin handles the
    // worker entrypoint automatically — the wrangler.toml no longer
    // needs a `main` field.
    expect(wranglerConfig.main).toBeUndefined();
    expect(wranglerConfig.name).toBe("et3");
  });

  it("serves the site only at its own domain, not a workers.dev copy", async () => {
    const wranglerText = await Bun.file("wrangler.toml").text();
    const wranglerConfig = Bun.TOML.parse(wranglerText) as {
      workers_dev?: boolean;
      preview_urls?: boolean;
    };

    // A full copy at et3.<account>.workers.dev competed with ethotechnics.org
    // in search. Preview versions still get links for review.
    expect(wranglerConfig.workers_dev).toBe(false);
    expect(wranglerConfig.preview_urls).toBe(true);
  });

  it("deploys the generated Astro Cloudflare Worker config", async () => {
    const packageJson = (await Bun.file("package.json").json()) as {
      scripts?: Record<string, string>;
    };

    // The deploy script checks the live site and undoes a broken deploy.
    expect(packageJson.scripts?.deploy).toContain(
      "bun run scripts/deploy-and-check.ts",
    );
    expect(WRANGLER_CONFIG).toBe("dist/server/wrangler.json");
    expect(packageJson.scripts?.["deploy:preview"]).toContain(
      "--config dist/server/wrangler.json",
    );
    expect(packageJson.scripts?.["preview:cf"]).toContain(
      "--config dist/server/wrangler.json",
    );
    expect(packageJson.scripts?.build).toContain("bun run patch:cf-worker");

    // Workers Builds runs `bun run deploy`; there is no legacy GitHub
    // Actions workflow in this repo.
    expect(await Bun.file(".github/workflows/deploy.yml").exists()).toBe(false);
  });
});

describe("src/pages holds routes and nothing else", () => {
  // subscribe.test.ts sat next to the endpoint it tested. Astro routes every
  // .ts file under src/pages, so the test shipped to production as
  // /api/subscribe.test, where it answered 500, and Vite pulled bun:test into
  // the worker bundle to get there.
  it("contains no test files", async () => {
    const { readdirSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");

    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((entry) => {
        const path = join(dir, entry);
        return statSync(path).isDirectory() ? walk(path) : [path];
      });

    const tests = walk("src/pages").filter((path) =>
      /\.(test|spec)\.[cm]?[jt]sx?$/.test(path),
    );

    expect(tests).toEqual([]);
  });
});
