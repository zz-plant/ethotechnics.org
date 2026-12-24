# Agent workflow and checks

Required execution flow for agent-authored changes.

## 1) Start of task

- Read repository and scoped `AGENTS.md` files.
- Confirm the relevant docs for the area you are editing.
- Keep scope narrow; avoid unrelated refactors.

## 2) During implementation

Run focused checks as you iterate:

- `bun run lint`.
- `bun run typecheck`.
- `bun run test:unit`.

The unit command covers tests colocated under `src/` and `packages/`, plus top-level
`tests/*.test.ts`. One suffix everywhere: `*.test.ts` for unit and integration tests,
`*.e2e.ts` for the Playwright suites under `tests/e2e/`, which run only through
`bun run test:e2e`.

- `bun run content:generate` after editing canonical `src/content/*.json` domains.
- `bun run content:check` to catch stale generated content wrappers.
- `bun run validate:json` when JSON/content schemas change.
- `bun run validate:glossary` for glossary updates.

## 3) Before commit

For code or mixed changes, run:

- `bun run check`.
- `bun run check:full` for release prep or periodic deep validation.

`bun run check` includes Prettier (`format:check`), drift validation for generated content wrappers, linting, type checks,
Astro checks, JSON/glossary validation, unit tests, review guardrails
(`check:review-guardrails`), and `agent:doctor` preflight checks. The steps run concurrently
through `scripts/check-all.ts`. A passing step prints one line and a failing step prints the tail
of its output; `bun run check -- --verbose` prints everything. `agent:doctor` also fails when Bun
or `node_modules` does not match the pins, which otherwise shows up as unrelated failures in other
steps.
`agent:doctor` now also enforces research freshness for watchlisted standards pages
via `scripts/research-watchlist.json`.

When updating a watchlisted resource, always update `const lastUpdated = "YYYY-MM-DD"`
in the page frontmatter area so the automation can track staleness in agentic flows.

Run `bun run check:review-guardrails:staged` for a fast pre-commit pass on staged `src/` and `docs/` files.

`bun install` turns on the git hooks. Before each commit they format the files in it and run the
staged guardrails. A file with changes you haven't staged is left as it is, and the hook names it.
If the clone already has its own hooks path, `bun run hooks:install` replaces it.

`bun run check:full` adds the SEO audit and coverage unit test run.

Two checks need a served build (`bun run preview:cf -- --port 4321`, or any base URL) and run
inside the Playwright suite: `bun run check:reachability <baseUrl>` fails on a static route
nobody can click to and on any internal link that does not lead to a page, and
`bun run check:sitemap <baseUrl>` fails on any sitemap URL that does not answer 200.

For docs-only changes:

- Run at least formatting checks (`bun run format:check` or equivalent file-scoped Prettier).
- `bun run check` may be skipped if no code behavior changed.
- Record the skip in commit/PR notes.

## 4) Finalization

- Ensure docs match current scripts and workflows.
- Summarize commands run and outcomes.
- Keep PR scope aligned to the request.

## API endpoints

- Add each JSON endpoint once, in the `API_ENDPOINTS` manifest in
  `src/utils/api/api-endpoints.ts` (path, one-line description, group).
- Add its response handler to the table in `src/pages/api/manifest.ts`.
- The catch-all route `src/pages/api/[...endpoint].ts` serves every listed
  path; no per-endpoint route file is needed.
- Response builders live in `src/utils/api/api-responses.ts`.
- Run `bun test src/utils/api/tests/api-manifest.test.ts` to verify the
  manifest and handler table match.
