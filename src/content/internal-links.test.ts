import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

import { walkFilesSync } from "../test/fs";

const CONTENT_ROOT = "src/content";
const EXTENSIONS = [".json", ".ts", ".mdx"];
const TRAILING_SLASH_URL = /"(\/[a-z0-9][a-z0-9/-]*)\/"/g;

const walk = (dir: string): string[] => walkFilesSync(dir, EXTENSIONS);

describe("stored internal links", () => {
  // Every page answers to one URL. A stored link with a trailing slash sends
  // the reader through a redirect to reach the page it already named.
  it("names paths without a trailing slash", () => {
    const offenders = walk(CONTENT_ROOT).flatMap((file) => {
      const matches = [
        ...readFileSync(file, "utf8").matchAll(TRAILING_SLASH_URL),
      ];
      return matches.map((match) => `${file}: ${match[0]}`);
    });

    expect(offenders).toEqual([]);
  });
});
