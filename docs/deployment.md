# Deployment

Guidance for shipping the site to Cloudflare Workers and verifying production output.

## Prerequisites

- Access to the Cloudflare account and target Worker/Pages project.
- Node.js 22 and Bun installed (`nvm use`, then `bun install`).
- `.env.local` present if you rely on local-only secrets; deployment uses Cloudflare-bound
  environment variables instead of `.env` files.

## Standard deploy flow

1. Build the Worker bundle with `bun run build` when you need to preview or inspect the output.
2. Preview the production output locally (optional but recommended):
   - `bun run preview` for the Astro preview server.
   - `bun run preview:cf` when you need to exercise Cloudflare bindings.
3. Deploy with Wrangler: `bun run deploy`.

The deploy script runs `bun run build` and then `scripts/deploy-and-check.ts`, which runs
`wrangler deploy --config dist/server/wrangler.json`, checks the live site, and undoes a deploy that
broke it. See [Release check and undo](#release-check-and-undo). Astro emits the Worker entry at
`dist/server/entry.mjs`, static assets under `dist/client`, and a generated Wrangler config at
`dist/server/wrangler.json` that ties those outputs together. Use the generated config for deploys;
plain `wrangler deploy` reads the root `wrangler.toml` and can publish an incomplete Worker.

Workers Builds runs one script per trigger, with no separate build command:

- `main`: `bun run deploy`.
- Other branches: `bun run deploy:dry-run` (build, then `wrangler deploy --dry-run`; nothing is
  uploaded) and `bun run deploy:preview` (build, then `wrangler versions upload`, which uploads a
  preview version of `et3` without promoting it).

`cloudflare.config.ts` pins the Cloudflare account for the cf CLI. Wrangler ignores it.

The build also runs `patch:cf-worker` after `astro build`. This keeps `nodejs_compat` available for
the Node APIs used during build/prerender while forcing Astro's generated Cloudflare Worker bootstrap
to use `createApp({ streaming: false })`. Without that patch, the Worker can return a 200 response
whose body is the literal string `[object Object]`.

The build then runs `build:search`, which starts that Worker locally, requests every sitemap
address, and writes the Pagefind index to `dist/client/pagefind`. A page that does not answer 200
fails the build. See [`ci-search-index.md`](ci-search-index.md).

## Worker build details

- The Cloudflare adapter uses Cloudflare's image service (`imageService` in `astro.config.mjs`).
- `bun run deploy` runs Wrangler through `bunx`, so no global install is needed.
- `public/.assetsignore` copies into `dist/client` so Wrangler serves only client assets from the
  asset binding.
- Session storage is off. To add it, define the KV binding in `wrangler.toml` before deploying.
- DNS for `ethotechnics.org` points to the Cloudflare Worker route set in Wrangler.

## Configuration files to know

- `wrangler.toml` defines the base Worker name, compatibility date, compatibility flags, bindings, and deployment target.
- `dist/server/wrangler.json` is generated during `bun run build` and is the config Wrangler deploys.
- `astro.config.mjs` controls the Cloudflare adapter and output mode.
- `public/` assets are copied to the Worker bundle during `bun run build`.

## Release check and undo

`scripts/deploy-and-check.ts` notes the live version, deploys, and then opens these addresses on
`ethotechnics.org` every 10 seconds:

- `/`, `/method`, `/casebook`, `/standards`, `/glossary`, and `/diagnostics`;
- `/readouts/release-check`, a readout that does not exist, which makes the Worker read KV;
- `/sitemap.xml` and `/pagefind/pagefind.js`.

A page works when it has the right status and content type, contains `<main`, `<h1`, and `</html>`,
and every style and script it loads from `/_astro/` opens. `[object Object]` with status 200 fails.

| What the check sees                                                    | What happens                                      | Build |
| ---------------------------------------------------------------------- | ------------------------------------------------- | ----- |
| Two good looks in a row, and `/deploy-manifest.json` names this commit | The new version stays                             | Green |
| Four looks in a row with a page that worked before the deploy broken   | `wrangler rollback` to the version that was live  | Red   |
| A page that already failed before the deploy                           | It is listed in the log and left out of the check | Green |
| No answer, a Cloudflare challenge, or an answer that keeps changing    | The new version stays; open the site and look     | Red   |
| The live version cannot be read before the deploy                      | Nothing is deployed                               | Red   |

After an undo the change is still on `main`, and the next deploy includes it. Fix or revert it first.

The undo restores the Worker and its static files. It does not restore readouts saved in the
`READOUTS` namespace or Worker secrets. The check does not submit forms, and it does not open every
page.

When you remove or rename a checked address, change `PAGE_CHECKS` in the script in the same commit. A
test fails if a checked address has no route.

To practice an undo, merge a small change whose pull request description has this line on its own:

```text
release-drill: yes
```

The version goes live, passes the check, and is put back. Its build ends red.

`bun run deploy:assets` deploys an existing build without the check.

## Verification checklist

- Confirm the deploy output reports the expected Worker name and environment.
- Confirm `wrangler.toml` uses the intended `compatibility_date` for the current release window.
- Confirm `compatibility_flags` still match project expectations (notably `nodejs_compat`).
- Load the homepage and a representative content page to verify layout, navigation, and metadata.
- If you touched JSON-backed content, spot-check the affected pages for missing copy.

## Current binding posture

- `[assets]` with the `ASSETS` binding for static output.
- `READOUTS` KV namespace backs shareable diagnostic readouts
  (`/api/readouts`, `/readouts/[id]`). The namespace id in `wrangler.toml` is
  live; creating it was required before the first deploy carrying the
  readouts feature.
- `NEWSLETTER_RATE_LIMITER` and `READOUT_RATE_LIMITER` rate-limit bindings
  (`[[ratelimits]]`; the namespace ids 1001 and 1002 keep their counters).
- Revisit this section when introducing new platform services so deploy
  reviews catch binding drift.

## Rollback and recovery

- A deploy that breaks a checked address is undone by the
  [release check](#release-check-and-undo). The rest of this section is for a fault it did not see.
- Put an earlier version back without a build: `bunx wrangler rollback --name et3`, or the
  Deployments tab of the `et3` Worker in Cloudflare.
- Re-deploy the last known good bundle by checking out the previous commit and running
  `bun run deploy`.
- If the deploy failed before upload, keep the previous Worker version published and resolve the
  local build error first.

## Troubleshooting

- If Wrangler fails to find the bundle, re-run `bun run build` and confirm
  `dist/server/entry.mjs` and `dist/server/wrangler.json` exist.
- If Cloudflare preview or production returns `[object Object]`, confirm `bun run build` printed
  `Patched Cloudflare worker streaming mode` before previewing or deploying.
- If routes 404 in production but not locally, confirm the route is present in `src/pages` and
  that the adapter settings in `astro.config.mjs` match the deployment target.
- For Playwright failures in CI, see `docs/cloudflare-playwright.md` for Cloudflare Pages
  specifics.

# Newsletter configuration

The subscription endpoint forwards validated addresses to a durable provider rather than
retaining personal data in the Worker. Configure `NEWSLETTER_WEBHOOK_URL` as a Worker secret
or environment variable and, when required by the provider, configure
`NEWSLETTER_WEBHOOK_TOKEN` with `wrangler secret put`. The webhook must accept a JSON object
with `email` and `source` fields. Without a webhook URL the endpoint fails closed with HTTP 503.
