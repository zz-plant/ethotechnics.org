import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/** Every file under `dir`, recursively, ending in one of `extensions`. */
export const walkFilesSync = (
  dir: string,
  extensions?: readonly string[],
): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return walkFilesSync(path, extensions);
    return !extensions || extensions.some((ext) => path.endsWith(ext))
      ? [path]
      : [];
  });
