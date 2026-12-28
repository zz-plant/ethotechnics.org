import { afterAll, describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import packageJson from "../package.json";

const scripts: Record<string, string> = packageJson.scripts;
const scratch = mkdtempSync(join(tmpdir(), "nothing-installed-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

describe("checks use the installed tools", () => {
  // With nothing installed, `bunx tsc` downloads and runs an abandoned package
  // called tsc. This repo's compiler comes from the package called typescript.
  it("never asks for tsc by its short name", () => {
    const offenders = Object.entries(scripts).filter(([, command]) =>
      /\b(?:bunx|npx|bun x)\b(?:\s+--?[\w-]+)*\s+tsc\b/.test(command),
    );
    expect(offenders).toEqual([]);
  });

  it("runs format, lint and type checks from node_modules", () => {
    for (const name of [
      "astro:check",
      "format",
      "format:check",
      "lint",
      "lint:fix",
      "typecheck",
    ]) {
      expect(scripts[name]).toStartWith("node_modules/.bin/");
    }
  });

  it("stops `bun run check` with one message when nothing is installed", () => {
    const run = Bun.spawnSync(
      [process.execPath, join(import.meta.dir, "check-all.ts")],
      { cwd: scratch },
    );
    expect(run.exitCode).toBe(1);
    expect(run.stdout.toString()).toBe("");
    expect(run.stderr.toString()).toContain("packages are missing");
    expect(run.stderr.toString()).toContain("bun install --frozen-lockfile");
  });
});
