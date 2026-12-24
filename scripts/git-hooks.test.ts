import { afterAll, describe, expect, it } from "bun:test";
import {
  chmodSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const repoRoot = join(import.meta.dir, "..");
const scratchDirs: string[] = [];
afterAll(() => {
  for (const dir of scratchDirs) rmSync(dir, { recursive: true, force: true });
});

const { CI: _ci, WORKERS_CI: _workersCi, ...env } = process.env;

const run = (cwd: string, cmd: string[], extraEnv = {}) => {
  const result = Bun.spawnSync(cmd, { cwd, env: { ...env, ...extraEnv } });
  return {
    exitCode: result.exitCode,
    output: `${result.stdout.toString()}${result.stderr.toString()}`,
  };
};

/** A checkout with this repo's hooks and stand-ins for the two tools. */
const checkout = ({ installed }: { installed: boolean }) => {
  const dir = mkdtempSync(join(tmpdir(), "git-hooks-"));
  scratchDirs.push(dir);
  run(dir, ["git", "init", "--quiet"]);
  cpSync(join(repoRoot, ".githooks"), join(dir, ".githooks"), {
    recursive: true,
  });
  mkdirSync(join(dir, "scripts"));
  for (const name of ["format-staged.ts", "install-git-hooks.ts"]) {
    cpSync(join(repoRoot, "scripts", name), join(dir, "scripts", name));
  }
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({
      scripts: { "check:review-guardrails:staged": "echo guardrails" },
    }),
  );
  if (installed) {
    const bin = join(dir, "node_modules/.bin");
    mkdirSync(bin, { recursive: true });
    for (const tool of ["prettier", "eslint"]) {
      // Each stand-in signs every file it is given.
      writeFileSync(
        join(bin, tool),
        `#!/bin/sh\nfor arg in "$@"; do case "$arg" in --*) ;; *) echo "// ${tool}" >> "$arg" ;; esac; done\n`,
      );
      chmodSync(join(bin, tool), 0o755);
    }
  }
  return dir;
};

const preCommit = (dir: string) => run(dir, ["sh", ".githooks/pre-commit"]);
const staged = (dir: string, file: string) =>
  run(dir, ["git", "show", `:${file}`]).output;

describe("pre-commit hook", () => {
  it("formats the files in the commit and no others", () => {
    const dir = checkout({ installed: true });
    mkdirSync(join(dir, "src/pages"), { recursive: true });
    writeFileSync(join(dir, "src/pages/[slug].astro"), "page\n");
    writeFileSync(join(dir, "a note.md"), "note\n");
    writeFileSync(join(dir, "left-out.md"), "note\n");
    run(dir, ["git", "add", "src", "a note.md"]);

    const result = preCommit(dir);

    expect(result.exitCode).toBe(0);
    expect(result.output).toContain("guardrails");
    expect(staged(dir, "src/pages/[slug].astro")).toBe(
      "page\n// eslint\n// prettier\n",
    );
    expect(staged(dir, "a note.md")).toBe("note\n// prettier\n");
    expect(readFileSync(join(dir, "left-out.md"), "utf8")).toBe("note\n");
  });

  it("leaves a partly staged file alone and says so", () => {
    const dir = checkout({ installed: true });
    writeFileSync(join(dir, "draft.md"), "one\n");
    run(dir, ["git", "add", "draft.md"]);
    writeFileSync(join(dir, "draft.md"), "one\ntwo\n");

    const result = preCommit(dir);

    expect(result.exitCode).toBe(0);
    expect(result.output).toContain("draft.md");
    expect(staged(dir, "draft.md")).toBe("one\n");
    expect(readFileSync(join(dir, "draft.md"), "utf8")).toBe("one\ntwo\n");
  });

  it("stops the commit when a tool fails", () => {
    const dir = checkout({ installed: true });
    writeFileSync(
      join(dir, "node_modules/.bin/prettier"),
      "#!/bin/sh\nexit 2\n",
    );
    writeFileSync(join(dir, "broken.md"), "note\n");
    run(dir, ["git", "add", "broken.md"]);

    expect(preCommit(dir).exitCode).toBe(2);
  });

  it("stops with one message when the packages are missing", () => {
    const result = preCommit(checkout({ installed: false }));

    expect(result.exitCode).toBe(1);
    expect(result.output).toContain("packages are missing");
  });
});

describe("turning the hooks on", () => {
  const afterInstall = (dir: string, extraEnv = {}) => {
    const { exitCode } = run(
      dir,
      [process.execPath, "scripts/install-git-hooks.ts", "--after-install"],
      extraEnv,
    );
    const path = run(dir, ["git", "config", "--local", "core.hooksPath"]);
    return { exitCode, hooksPath: path.output.trim() };
  };

  it("happens after an install", () => {
    const dir = checkout({ installed: true });
    expect(afterInstall(dir)).toEqual({ exitCode: 0, hooksPath: ".githooks" });
  });

  it("does nothing on a build machine", () => {
    const dir = checkout({ installed: true });
    expect(afterInstall(dir, { CI: "true" })).toEqual({
      exitCode: 0,
      hooksPath: "",
    });
  });

  it("keeps a hooks path that is already set", () => {
    const dir = checkout({ installed: true });
    run(dir, ["git", "config", "core.hooksPath", "my-hooks"]);
    expect(afterInstall(dir)).toEqual({ exitCode: 0, hooksPath: "my-hooks" });
  });
});
