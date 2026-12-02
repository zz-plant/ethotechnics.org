const normalizePath = (path: string) => {
  const [clean] = path.split(/[?#]/, 1);
  if (!clean) return "/";

  const trimmed =
    clean.endsWith("/") && clean !== "/" ? clean.slice(0, -1) : clean;

  return trimmed || "/";
};

const normalizeHash = (value?: string) => {
  if (!value) return "";
  const [, hash = ""] = value.split("#", 2);
  return hash ? `#${hash}` : "";
};

const isHashLink = (href: string) => href.includes("#");

const isSameDocumentHashLink = (href: string) => {
  if (!isHashLink(href)) return false;
  return normalizePath(href) === "/";
};

const isCurrentLink = (
  href: string,
  currentPath: string,
  matchSection = false,
) => {
  if (isHashLink(href)) return false;

  const normHref = normalizePath(href);
  const normCurrent = normalizePath(currentPath);

  if (normHref === normCurrent) return true;

  if (matchSection && normHref !== "/") {
    return normCurrent.startsWith(`${normHref}/`);
  }

  return false;
};

const getAriaCurrent = (
  href: string,
  currentPath: string,
  currentHash = "",
  matchSection = false,
) => {
  if (isCurrentLink(href, currentPath, false)) return "page";

  if (
    isSameDocumentHashLink(href) &&
    normalizePath(currentPath) === "/" &&
    normalizeHash(href) === normalizeHash(currentHash)
  ) {
    return "location";
  }

  if (matchSection && isCurrentLink(href, currentPath, true)) {
    return "true";
  }

  return undefined;
};

/**
 * aria-current for one link in the header menu. The page's own link gets
 * "page". A page the menu does not list, such as a mechanism or a glossary
 * entry, marks its nearest listed ancestor "true", so a screen reader hears
 * the section the header underlines. `navHrefs` is every href in the menu;
 * only the longest match is marked, so /diagnostics stays unmarked on a tool
 * page that has its own link.
 */
const getNavAriaCurrent = (
  href: string,
  navHrefs: readonly string[],
  currentPath: string,
  currentHash = "",
) => {
  const own = getAriaCurrent(href, currentPath, currentHash);
  if (own) return own;

  const nearest = navHrefs
    .filter((candidate) => isCurrentLink(candidate, currentPath, true))
    .reduce<string | undefined>(
      (best, candidate) =>
        best === undefined ||
        normalizePath(candidate).length > normalizePath(best).length
          ? candidate
          : best,
      undefined,
    );

  return nearest !== undefined && normalizePath(nearest) === normalizePath(href)
    ? "true"
    : undefined;
};

const isSectionCurrent = (
  section: { href?: string; links: Array<{ href: string }> },
  currentPath: string,
): boolean => {
  if (section.href && isCurrentLink(section.href, currentPath, true)) {
    return true;
  }

  return section.links.some((link) =>
    isCurrentLink(link.href, currentPath, true),
  );
};

const toViewTransitionName = (href: string, scope: "desktop" | "mobile") => {
  const normalized = normalizePath(href);
  const slug = normalized
    .replace(/^\/|\/$/g, "")
    .replace(/[^a-zA-Z0-9-]+/g, "-")
    .toLowerCase()
    .replace(/^-+|-+$/g, "");

  return `nav-link-${scope}-${slug || "home"}`;
};

export {
  getAriaCurrent,
  getNavAriaCurrent,
  isCurrentLink,
  isHashLink,
  isSameDocumentHashLink,
  isSectionCurrent,
  normalizePath,
  toViewTransitionName,
};
