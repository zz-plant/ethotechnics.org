import { afterAll, describe, expect, it } from "bun:test";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import {
  changedWords,
  hasWords,
  ownedFiles,
  parseOwners,
  wordsIn,
} from "./merge-guard.mjs";

const root = join(import.meta.dir, "..");
const read = (file: string) => readFileSync(join(root, file), "utf8");
const OWNERS = read(".github/CODEOWNERS");
const owners = parseOwners(OWNERS);
const owned = (...files: string[]) => ownedFiles(files, owners);

const tracked = Bun.spawnSync(["git", "ls-files", "-z"], { cwd: root })
  .stdout.toString()
  .split("\0")
  .filter(Boolean);

describe("files with an owner", () => {
  it("leaves layout without one", () => {
    expect(
      owned(
        "src/styles/base.css",
        "src/styles/components/shell.css",
        "src/components/CasebookGrid.astro",
        "src/pages/index.astro",
        "src/client/navigation-menus.ts",
        "tests/e2e/smoke.e2e.ts",
      ),
    ).toEqual([]);
  });

  it("gives one to everything Kanav decides", () => {
    const files = [
      "src/content/theory/an-essay.mdx",
      "src/content/method.ts",
      "src/data/casebook.json",
      "src/features/burden-modeler/BurdenModeler.tsx",
      "src/client/self-test.ts",
      "src/pages/api/subscribe.ts",
      "src/pages/robots.txt.ts",
      "src/components/NewsletterSignup.astro",
      "src/layouts/BaseLayout.astro",
      "src/styles/theme.css",
      "src/middleware.ts",
      "public/llms.txt",
      "packages/conformance/src/index.ts",
      "scripts/deploy-and-check.ts",
      "scripts/merge-guard.mjs",
      ".github/CODEOWNERS",
      ".github/workflows/merge-guard.yml",
      "AGENTS.md",
      "CHANGELOG.md",
      "docs/merging-by-itself.md",
      "package.json",
      "bun.lock",
      "wrangler.toml",
      "a-new-file.ts",
      "src/a-new-folder/page.astro",
    ];
    expect(owned(...files)).toEqual(files);
  });

  it("names only files that exist", () => {
    const stale = owners.filter(
      ({ pattern }: { pattern: string }) =>
        pattern !== "*" &&
        ownedFiles(tracked, [
          { pattern: "*", owned: false },
          { pattern, owned: true },
        ]).length === 0,
    );
    expect(stale).toEqual([]);
  });

  it("stops on a pattern the guard does not understand", () => {
    for (const line of ["docs/", "/src/**", "/file?.ts", "*.md"]) {
      expect(() => parseOwners(line)).toThrow("not one");
    }
  });
});

const change = (file: string, before: string, after: string) =>
  changedWords([{ file, before, after }]);
const same = { added: [], removed: [], unreadable: [] };

const page = (code: string, markup: string) =>
  `---\n${code}\n---\n\n${markup}\n`;

describe("the words in a file", () => {
  it("can be read in every page, component and script without an owner", () => {
    const files = tracked.filter(
      (file) =>
        owned(file).length === 0 &&
        hasWords(file) &&
        /\.(astro|ts|css)$/.test(file),
    );
    expect(files.length).toBeGreaterThan(150);
    expect(files.filter((file) => wordsIn(file, read(file)) === null)).toEqual(
      [],
    );
  });

  it("are the ones a visitor reads or hears", () => {
    expect(
      wordsIn(
        "a.astro",
        page(
          'import Card from "@/components/Card.astro";\n// A comment.',
          '{/* no */}<Card class="wide" title="Who pays">Left <b>out</b></Card>',
        ),
      ),
    ).toEqual(["title: Who pays", "Left", "out"]);
    expect(wordsIn("a.ts", 'button.textContent = "Copied";')).toEqual([
      "Copied",
    ]);
    expect(wordsIn("a.css", '.a::after { content: "Draft"; }')).toEqual([
      "Draft",
    ]);
  });

  it("don't change with the layout around them", () => {
    expect(
      change(
        "a.astro",
        page('import A from "./A.astro";', "<p>Who pays\n  for it</p>"),
        page(
          'import B from "./B.astro";',
          '<div class="grid"><p id="x">Who pays for\n it</p></div>',
        ),
      ),
    ).toEqual(same);
  });

  it("change when a word, a figure or the code above a page does", () => {
    const before = page("const cases = 5;", "<p>Who pays</p>");
    expect(
      change("a.astro", before, page("const cases = 5;", "<p>Who paid</p>")),
    ).toEqual({ added: ["Who paid"], removed: ["Who pays"], unreadable: [] });
    expect(
      change("a.astro", before, page("const cases = 6;", "<p>Who pays</p>"))
        .added,
    ).toEqual(["const cases = 6;"]);
  });

  it("count when a page's script shows them, or they stand alone", () => {
    const changed: [string, string, string][] = [
      ["a.ts", 'ok ? "yes" : "no"', 'ok ? "yes" : "nope"'],
      ["a.astro", "<a data-case={x.title}>x</a>", '<a data-case={"A"}>x</a>'],
      ["a.astro", "<A kicker={`On ${x}`} />", "<A kicker={`In ${x}`} />"],
      ["a.astro", "<A {title} />", "<A {name} />"],
    ];
    for (const [file, before, after] of changed) {
      expect(change(file, before, after).added).toHaveLength(1);
    }
  });

  it("count as changed when they can't be read", () => {
    expect(change("a.ts", "", 'b("never ends').unreadable).toEqual(["a.ts"]);
    expect(change("a.png", "", "x").unreadable).toEqual(["a.png"]);
  });
});

describe("on a branch", () => {
  const dir = mkdtempSync(join(tmpdir(), "merge-guard-"));
  const guard = `${dir}.mjs`;
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
    rmSync(guard, { force: true });
  });
  const git = (...args: string[]) => {
    const { exitCode, stderr } = Bun.spawnSync(
      ["git", "-c", "user.name=t", "-c", "user.email=t@t", ...args],
      { cwd: dir },
    );
    if (exitCode !== 0) throw new Error(stderr.toString());
  };
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), text);
  };

  git("init", "-q", "-b", "main");
  write(".github/CODEOWNERS", OWNERS);
  write("src/content/theory/essay.mdx", "The essay.\n");
  write("src/styles/base.css", "a{color:red}\n");
  write("src/pages/index.astro", page("const n = 5;", "<p>Who pays</p>"));
  git("add", "-A");
  git("commit", "-qm", "main");
  git("update-ref", "refs/remotes/origin/main", "HEAD");
  copyFileSync(join(import.meta.dir, "merge-guard.mjs"), guard);

  const run = (edit: () => void) => {
    git("checkout", "-q", "-B", "branch", "main");
    edit();
    git("add", "-A");
    git("commit", "-qm", "branch");
    const { exitCode, stderr } = Bun.spawnSync(["node", guard], { cwd: dir });
    return { exitCode, said: stderr.toString() };
  };

  it("passes a layout fix", () => {
    const { exitCode } = run(() => {
      write("src/styles/base.css", "a{color:blue}\n");
      write(
        "src/pages/index.astro",
        page("const n = 5;", '<div class="b"><p>Who pays</p></div>'),
      );
    });
    expect(exitCode).toBe(0);
  });

  it("holds an essay, a changed word, and either mixed into a fix", () => {
    const essay = run(() => {
      write("src/styles/base.css", "a{color:blue}\n");
      write("src/content/theory/essay.mdx", "Changed.\n");
    });
    expect(essay.exitCode).toBe(1);
    expect(essay.said).toContain("src/content/theory/essay.mdx");

    const word = run(() =>
      write("src/pages/index.astro", page("const n = 5;", "<p>Who paid</p>")),
    );
    expect(word.exitCode).toBe(1);
    expect(word.said).toContain("Who paid");
  });

  it("holds a new file, and not a new browser test", () => {
    const file = run(() => write("src/styles/new.css", "a{color:blue}\n"));
    expect(file.exitCode).toBe(1);
    expect(file.said).toContain("These files are new:\n  src/styles/new.css");
    expect(
      run(() => {
        write("src/styles/base.css", "a{color:blue}\n");
        write("tests/e2e/blue.e2e.ts", 'test("is blue", () => {});\n');
      }).exitCode,
    ).toBe(0);
  });

  it("holds an owned file that is moved, deleted or linked to", () => {
    const essay = "src/content/theory/essay.mdx";
    expect(run(() => git("mv", essay, "src/pages/e.astro")).exitCode).toBe(1);
    expect(run(() => git("rm", "-q", essay)).exitCode).toBe(1);
    expect(
      run(() => symlinkSync("../content", join(dir, "src/pages/x.astro")))
        .exitCode,
    ).toBe(1);
  });

  it("can't be loosened by the branch it judges", () => {
    const { exitCode, said } = run(() => {
      write(".github/CODEOWNERS", "*\n");
      write("src/content/theory/essay.mdx", "Changed.\n");
    });
    expect(exitCode).toBe(1);
    expect(said).toContain("src/content/theory/essay.mdx");
  });
});
