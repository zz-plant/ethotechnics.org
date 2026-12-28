#!/usr/bin/env bun
/**
 * Formats the files in a commit, so formatting never reaches the pull
 * request's check. .githooks/pre-commit runs it before every commit.
 *
 * A file with some changes staged and others not is left alone: formatting
 * rewrites the whole file, and staging it again would put the held-back
 * changes into the commit.
 */
import { lstatSync } from "node:fs";

const git = (...args: string[]): string => {
  const run = Bun.spawnSync(["git", ...args], { stderr: "inherit" });
  if (run.exitCode !== 0) process.exit(run.exitCode);
  return run.stdout.toString();
};

const names = (output: string): string[] => output.split("\0").filter(Boolean);

const runTool = (tool: string, args: string[]) => {
  const run = Bun.spawnSync([`node_modules/.bin/${tool}`, ...args], {
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (run.exitCode !== 0) process.exit(run.exitCode);
};

const staged = names(
  git("diff", "--cached", "--name-only", "-z", "--diff-filter=ACMR"),
);
const heldBack = new Set(names(git("diff", "--name-only", "-z")));

const partlyStaged = staged.filter((file) => heldBack.has(file));
if (partlyStaged.length > 0) {
  console.log(
    `[pre-commit] Not formatted, because each has changes you haven't staged: ${partlyStaged.join(", ")}`,
  );
}

const files = staged.filter(
  (file) => !heldBack.has(file) && lstatSync(file).isFile(),
);
const lintable = files.filter((file) =>
  /^src\/.*\.(?:ts|tsx|astro)$/.test(file),
);

if (lintable.length > 0) runTool("eslint", ["--fix", ...lintable]);
if (files.length > 0) {
  runTool("prettier", [
    "--write",
    "--ignore-unknown",
    "--log-level=warn",
    ...files,
  ]);
  git("add", "--", ...files);
}
