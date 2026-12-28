import { chmodSync, existsSync } from "node:fs";
import { join } from "node:path";

const repoRoot = process.cwd();
const hooksDir = join(repoRoot, ".githooks");
const hooks = ["pre-commit", "commit-msg"] as const;

// `bun install` runs this through the `prepare` script, so nobody has to
// remember `bun run hooks:install`. That path stays out of the way: it does
// nothing on a build machine, outside a git checkout, or where the hooks path
// already has a value.
if (process.argv.includes("--after-install")) {
  const current = Bun.spawnSync(["git", "config", "core.hooksPath"]);
  if (
    process.env["CI"] ||
    process.env["WORKERS_CI"] ||
    !existsSync(join(repoRoot, ".git")) ||
    current.stdout.toString().trim() !== ""
  ) {
    process.exit(0);
  }
}

for (const hook of hooks) {
  const hookPath = join(hooksDir, hook);
  if (!existsSync(hookPath)) {
    console.error(`❌ Missing .githooks/${hook} hook script.`);
    process.exit(1);
  }
  chmodSync(hookPath, 0o755);
}

const processResult = Bun.spawnSync([
  "git",
  "config",
  "--local",
  "core.hooksPath",
  ".githooks",
]);

if (processResult.exitCode !== 0) {
  console.error("❌ Failed to configure Git hooks path.");
  console.error(new TextDecoder().decode(processResult.stderr));
  process.exit(processResult.exitCode ?? 1);
}

console.log(
  "✅ Git hooks installed. pre-commit formats the files you commit and runs the staged review guardrails; commit-msg checks the subject line.",
);
