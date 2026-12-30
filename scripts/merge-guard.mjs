#!/usr/bin/env node
/**
 * Fails when a pull request has to wait for Kanav, so only layout and bug
 * fixes can merge by themselves. It fails on either of these:
 *
 *  1. A changed file has an owner in .github/CODEOWNERS.
 *  2. A changed file without an owner says different words than before.
 *
 * GitHub's own code owner rule can't do this here: every pull request is
 * opened from the owner's account, and GitHub counts the owner's own pull
 * request as approved.
 *
 * It runs from main, never from the pull request, so a pull request can't
 * loosen it for itself. docs/merging-by-itself.md says what it is for and how to
 * turn it off. It uses only Node, because nothing is installed where it runs.
 *
 *   node scripts/merge-guard.mjs [commit]     compares with origin/main
 *
 * The word check reads text, not meaning, and when it can't tell it holds the
 * change. It doesn't see a page that looks wrong, or words that a style hides.
 */

import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** CODEOWNERS as { pattern, owned }. Any form that file doesn't use is an error. */
export function parseOwners(text) {
  return text
    .split("\n")
    .map((line) => line.replace(/(^|\s)#.*$/, "").trim())
    .filter(Boolean)
    .map((line) => {
      const [pattern, ...owners] = line.split(/\s+/);
      if (
        pattern !== "*" &&
        (!pattern.startsWith("/") || /\*\*|[?[\]\\]/.test(pattern))
      ) {
        throw new Error(
          `CODEOWNERS pattern ${pattern} is not one the merge guard understands`,
        );
      }
      return { pattern, owned: owners.length > 0 };
    });
}

function matches(pattern, file) {
  if (pattern === "*") return true;
  const body = pattern
    .slice(1)
    .split("*")
    .map((part) => part.replace(/[.+^${}()|]/g, "\\$&"))
    .join("[^/]*");
  // A pattern names a file, or a folder and everything in it.
  return new RegExp(`^${body}${pattern.endsWith("/") ? ".+" : "(/.*)?"}$`).test(
    file,
  );
}

/** The files that need Kanav. The last matching line wins; no match is owned. */
export function ownedFiles(files, owners) {
  return files.filter(
    (file) =>
      owners.findLast(({ pattern }) => matches(pattern, file))?.owned ?? true,
  );
}

// Test names are sentences no visitor reads.
const TEST_FILE = /(^|\/)tests?\/|\.(test|e2e)\.[a-z]+$/;
/** An expression inside a template literal, where its value will be. */
const SLOT = "\uE000";
/** Where a tag was, so a line that only wraps differently reads the same. */
const CUT = "\uE001";
const REGEX_BEFORE = /(^|[=(,:[!&|?{};+\-*%~^<>]|=>|\breturn|\btypeof|\bcase)$/;

/**
 * The string and template literals in JavaScript or TypeScript, each with the
 * code just before it. Throws on text it can't follow to the end.
 */
export function readStrings(source) {
  const found = [];

  const readCode = (start, closing) => {
    let at = start;
    let depth = 0;
    // Recent code without comments or space, to tell a regex from a division.
    let before = "";
    const push = (text) => {
      found.push({ text, before });
      before = `${before}""`.slice(-60);
    };
    while (at < source.length) {
      const char = source[at];
      const next = source[at + 1];
      if (char === "/" && next === "/") {
        const end = source.indexOf("\n", at);
        at = end === -1 ? source.length : end;
      } else if (char === "/" && next === "*") {
        const end = source.indexOf("*/", at + 2);
        if (end === -1) throw new Error("a comment never ends");
        at = end + 2;
      } else if (char === '"' || char === "'") {
        let text = "";
        at += 1;
        while (source[at] !== char) {
          if (at >= source.length || source[at] === "\n") {
            throw new Error("a string never ends");
          }
          if (source[at] === "\\") {
            text += readEscape(at);
            at += 2;
          } else {
            text += source[at];
            at += 1;
          }
        }
        at += 1;
        push(text);
      } else if (char === "`") {
        let text = "";
        at += 1;
        while (source[at] !== "`") {
          if (at >= source.length) throw new Error("a template never ends");
          if (source[at] === "\\") {
            text += readEscape(at);
            at += 2;
          } else if (source[at] === "$" && source[at + 1] === "{") {
            at = readCode(at + 2, "}");
            text += SLOT;
          } else {
            text += source[at];
            at += 1;
          }
        }
        at += 1;
        push(text);
      } else if (char === "/" && REGEX_BEFORE.test(before)) {
        let inClass = false;
        at += 1;
        while (source[at] !== "/" || inClass) {
          if (at >= source.length || source[at] === "\n") {
            throw new Error("a regular expression never ends");
          }
          if (source[at] === "\\") at += 1;
          else if (source[at] === "[") inClass = true;
          else if (source[at] === "]") inClass = false;
          at += 1;
        }
        at += 1;
        before = `${before}0`.slice(-60);
      } else {
        if (char === "{") depth += 1;
        if (char === "}") {
          if (closing === "}" && depth === 0) return at + 1;
          depth -= 1;
        }
        if (!/\s/.test(char)) before = `${before}${char}`.slice(-60);
        else if (/\w$/.test(before) && /\w/.test(next ?? "")) before += " ";
        at += 1;
      }
    }
    if (closing) throw new Error("a template expression never ends");
    return at;
  };

  const readEscape = (at) => {
    const char = source[at + 1];
    return char === "n" || char === "t" || char === "\n" ? " " : (char ?? "");
  };

  readCode(0, null);
  return found;
}

const LETTER = /\p{L}/u;
const tidy = (text) => text.replace(/\s+/g, " ").trim();

// Attributes only a browser or a stylesheet uses. A change in any other one
// counts, since a page or its script may show it.
const MACHINE =
  /^(class(name|:list)?|id|key|slot|href|src|srcset|sizes|style|type|rel|target|for|role|media|d|points|transform|viewbox|fill|stroke.*|preserveaspectratio|allow|sandbox|autocomplete|http-equiv|property|width|height|x|y|[cr][xy]?|[xy][12]|tabindex|loading|decoding|fetchpriority|variant|size|tone|align|layout|as|on.*|aria-(?!label$|description$|roledescription$|valuetext$|placeholder$|braille).*|client:.*|is:.*|define:.*|transition:.*|xmlns.*)$/i;

/** The end of a value in braces that opens at `at`, past the last brace. */
function closeBrace(text, at) {
  let depth = 0;
  for (let end = at; end < text.length; end += 1) {
    if (text[end] === "{") depth += 1;
    else if (text[end] === "}") {
      depth -= 1;
      if (depth === 0) return end + 1;
    }
  }
  return text.length;
}

function readAttributes(tag, add) {
  const name = /([^\s"'<>=/{}]+)(\s*=\s*)?|\{/g;
  name.lastIndex = tag.match(/^<\/?[\w:.-]*/)?.[0].length ?? 0;
  for (let found = name.exec(tag); found; found = name.exec(tag)) {
    let at = found.index;
    if (found[0] === "{") {
      // {title} or {...post}, which names what is shown.
      const end = closeBrace(tag, at);
      add(tidy(tag.slice(at, end)));
      name.lastIndex = end;
      continue;
    }
    if (!found[2]) continue;
    at = name.lastIndex;
    const open = tag[at];
    let end = at;
    if (open === "{") end = closeBrace(tag, at);
    else if (open && "\"'`".includes(open)) {
      end = tag.indexOf(open, at + 1) + 1 || tag.length;
    } else while (end < tag.length && !/[\s>]/.test(tag[end])) end += 1;
    name.lastIndex = end;
    const value = tidy(tag.slice(at, end).replace(/^["'`]|["'`]$/g, ""));
    if (!MACHINE.test(found[1]) && /[\p{L}\p{N}]/u.test(value)) {
      add(`${found[1]}: ${value}`);
    }
  }
}

/** What markup says: its text, and the attributes that are read out. */
function readMarkup(markup, add) {
  let text = markup.replace(/<!--[\s\S]*?-->/g, "");
  // A piece that starts or ends inside a tag, as in '<a href="' + url + '">'.
  text = text.replace(/^[^<>]*["'\s]\s*\/?>/, (piece) => {
    readAttributes(piece, add);
    return CUT;
  });
  text = text.replace(/<[a-z/][^<>]*$/i, (piece) => {
    readAttributes(piece, add);
    return CUT;
  });
  text = text.replace(/<\/?[a-z][^<>]*>/gi, (tag) => {
    readAttributes(tag, add);
    return CUT;
  });
  for (const run of text.split(CUT)) {
    const words = tidy(run);
    if (/[\p{L}\p{N}]/u.test(words)) add(words);
  }
}

/** Text that can only be a selector, an address or a list of class names. */
function isMachine(text) {
  return (
    /^\s*[.#@[][\w-]/.test(text) ||
    /^\((min|max|prefers|hover|any|pointer|orientation)-?/.test(text) ||
    /^(https?:|\/|\.\.?\/|data:|mailto:)\S*$/.test(text) ||
    /^-?[\d.\uE000]+(px|r?em|m?s|v[hw]|deg|fr)$/.test(text) ||
    (/^\s*[\w\uE000-]+(\s+[\w\uE000-]+)*\s*$/.test(text) && /--|__/.test(text))
  );
}

const NAMES_CLASSES = /(class(Name)?|classList\.\w+\()["']?[=:(]*$/i;
const NAMES_MODULE = /(\bfrom|\bimport\(?|require\()$/;
// Where a single word is a name in the code: compared with another value, or
// handed to a function that takes names.
const TAKES_NAMES =
  /([=!]==?|\bcase|\btypeof\w*|\b(addEventListener|removeEventListener|querySelector(All)?|closest|matches|(get|set|has|remove|toggle)Attribute(NS)?|getElementById|getElementsBy\w+|createElement(NS)?|(get|set|remove)Item|(Custom)?Event|matchMedia|(get|set|remove)Property(Value)?|has|get|includes|startsWith|endsWith|indexOf|split)\()$/;

function readScript(source, add) {
  for (const { text, before } of readStrings(source)) {
    if (NAMES_CLASSES.test(before) || NAMES_MODULE.test(before)) continue;
    if (/^\s*([\w:.-]+="[^"]*"\s*)+$/.test(text)) {
      readAttributes(text, add);
    } else if (/<\/?[a-z][^<>]*>|<[a-z][^<>]*$|^["'][^<>]*>/i.test(text)) {
      readMarkup(text, add);
    } else if (LETTER.test(text) && !isMachine(text)) {
      if (/\s/.test(text.trim()) || !TAKES_NAMES.test(before)) add(tidy(text));
    }
  }
}

function readStyles(source, add) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, value] of css.matchAll(/(?:\bcontent|--[\w-]+)\s*:([^;}]*)/g)) {
    for (const [string] of value
      .replace(/url\([^)]*\)/g, "")
      .matchAll(/"[^"]*"|'[^']*'/g)) {
      if (LETTER.test(string)) add(string.slice(1, -1));
    }
  }
}

function readPage(source, add) {
  let page = source;
  const front = page.match(/^\s*---\n([\s\S]*?)\n---(?=\n|$)/);
  if (front) {
    // The code above a page picks the facts and figures it shows, so any
    // change there counts, apart from imports and comments.
    const code = front[1]
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/^import\b[\s\S]*?from\s*["'][^"']*["'];?$/gm, "");
    for (const line of code.split("\n")) if (line.trim()) add(tidy(line));
    page = page.slice(front[0].length);
  }
  page = page
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
      readStyles(css, add);
      return CUT;
    })
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_, code) => {
      readScript(code, add);
      return CUT;
    });
  readMarkup(page, add);
}

const READERS = [
  [/\.css$/, readStyles],
  [/\.(js|mjs|ts)$/, readScript],
  [/\.(html|astro|svg)$/, readPage],
];

/** Whether the word check has anything to read in this file. */
export const hasWords = (file) => !TEST_FILE.test(file);

/** The words a file says, or null when there is no way to read them. */
export function wordsIn(file, source) {
  const reader = READERS.find(([pattern]) => pattern.test(file))?.[1];
  if (!reader) return null;
  const words = [];
  try {
    reader(source, (text) => words.push(text));
  } catch {
    return null;
  }
  return words;
}

/**
 * What changed in the words of these files. Moving a sentence from one of them
 * to another is no change.
 * @param {{ file: string, before: string, after: string }[]} files
 */
export function changedWords(files) {
  const count = new Map();
  const unreadable = [];
  for (const { file, before, after } of files) {
    const old = wordsIn(file, before);
    const now = wordsIn(file, after);
    if (old === null || now === null) {
      unreadable.push(file);
      continue;
    }
    for (const text of old) count.set(text, (count.get(text) ?? 0) - 1);
    for (const text of now) count.set(text, (count.get(text) ?? 0) + 1);
  }
  const entries = [...count];
  return {
    unreadable,
    added: entries.filter(([, n]) => n > 0).map(([text]) => text),
    removed: entries.filter(([, n]) => n < 0).map(([text]) => text),
  };
}

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

/** A file at a commit, or "" when it isn't there. */
function fileAt(commit, file) {
  return git("ls-tree", "--name-only", "-z", commit, "--", file)
    ? git("show", `${commit}:${file}`)
    : "";
}

const list = (items) => {
  const shown = items.slice(0, 40).map((item) => `  ${item.slice(0, 160)}`);
  if (items.length > 40) shown.push(`  and ${items.length - 40} more`);
  return shown.join("\n");
};

/** Why the change from `base` to `commit` waits for Kanav. Empty: it doesn't. */
export function reasonsToWait({ base, commit, owners }) {
  // --no-renames lists a moved file under both names, so moving an owned file
  // away counts. The raw form also shows a file that became a link.
  const changes = git("diff", "--raw", "--no-renames", "-z", base, commit)
    .split("\0")
    .filter(Boolean);
  const files = changes.filter((_, index) => index % 2 === 1);
  const links = files.filter((_, index) =>
    /^:?(120000|160000|\d+ (120000|160000)) /.test(changes[index * 2]),
  );
  if (files.length === 0) return [];

  const reasons = [];
  const owned = ownedFiles(files, owners);
  if (owned.length > 0) {
    reasons.push(`These files have an owner:\n${list(owned)}`);
  }
  // A folder without an owner frees the files in it now, not later ones. A new
  // test may come with its fix.
  const added = files.filter(
    (file, index) =>
      / A\d*$/.test(changes[index * 2]) &&
      !owned.includes(file) &&
      !TEST_FILE.test(file),
  );
  if (added.length > 0) reasons.push(`These files are new:\n${list(added)}`);
  if (links.length > 0) reasons.push(`These are links:\n${list(links)}`);

  const words = changedWords(
    files
      .filter((file) => !owned.includes(file) && !links.includes(file))
      .filter(hasWords)
      .map((file) => ({
        file,
        before: fileAt(base, file),
        after: fileAt(commit, file),
      })),
  );
  if (words.added.length > 0) {
    reasons.push(`These words are new:\n${list(words.added)}`);
  }
  if (words.removed.length > 0) {
    reasons.push(`These words are gone:\n${list(words.removed)}`);
  }
  if (words.unreadable.length > 0) {
    reasons.push(
      `The words in these can't be read:\n${list(words.unreadable)}`,
    );
  }
  return reasons;
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  const commit = process.argv[2] ?? "HEAD";
  const reasons = reasonsToWait({
    commit,
    base: git("merge-base", "origin/main", commit).trim(),
    owners: parseOwners(git("show", "origin/main:.github/CODEOWNERS")),
  });
  if (reasons.length === 0) {
    console.log("Layout and code only, so this may merge by itself.");
  } else {
    console.error(`This waits for Kanav.\n\n${reasons.join("\n\n")}`);
    process.exitCode = 1;
  }
}
