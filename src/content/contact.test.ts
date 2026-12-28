import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

import { walkFilesSync } from "../test/fs";

/**
 * The participate page names one inbox, hello@ethotechnics.org. Publication
 * records also listed research@, standards@, institute@, and diagnostics@,
 * which no page explained and nobody was named as reading. Contact goes to the
 * inbox the site names; security reports keep their own address, which
 * security.txt publishes.
 */

const SOURCE_EXTENSIONS = [".astro", ".ts", ".tsx", ".json", ".mdx", ".txt"];

const walk = (dir: string): string[] => walkFilesSync(dir, SOURCE_EXTENSIONS);

const sources = [...walk("src"), ...walk("public")].filter(
  (file) => !file.endsWith("contact.test.ts"),
);

describe("contact addresses", () => {
  it("sends no one to a role inbox the site does not name", () => {
    const retired =
      /\b(research|standards|institute|diagnostics)@ethotechnics\.org/;
    const offenders = sources.filter((file) =>
      retired.test(readFileSync(file, "utf8")),
    );
    expect(offenders).toEqual([]);
  });

  // SECURITY.md is where GitHub sends a reporter. It sent them to the
  // repository's private advisory form, which GitHub offers outsiders only
  // while private vulnerability reporting is switched on, and it was off. The
  // site's policy and security.txt name an inbox; SECURITY.md names the same.
  it("gives SECURITY.md a reporting address security.txt publishes", () => {
    const published = readFileSync("public/.well-known/security.txt", "utf8")
      .split("\n")
      .filter((line) => line.startsWith("Contact: mailto:"))
      .map((line) => line.slice("Contact: mailto:".length).trim());
    const policy = readFileSync("SECURITY.md", "utf8");
    expect(published.length).toBeGreaterThan(0);
    expect(published.some((address) => policy.includes(address))).toBe(true);
  });
});
