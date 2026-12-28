/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

declare module "*.astro" {
  const Component: import("astro/runtime/server").AstroComponentFactory;
  export default Component;
}

// Cloudflare runtime type for Astro.locals.runtime
type Runtime = import("@astrojs/cloudflare").Runtime<Env>;

declare namespace App {
  interface Locals extends Runtime {}
}

interface Env {
  EVENTS?: {
    writeDataPoint(point: {
      indexes?: string[];
      blobs?: string[];
      doubles?: number[];
    }): void;
  };
  RETRIEVAL_PROVIDER_CIDRS?: string;
  NEWSLETTER_WEBHOOK_URL?: string;
  NEWSLETTER_WEBHOOK_TOKEN?: string;
  NEWSLETTER_RATE_LIMITER?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
}

/** Route → ISO date of the page's last commit (scripts/lib/page-dates.ts). */
declare module "virtual:page-dates" {
  const pageDates: Record<string, string>;
  export default pageDates;
}

declare module "/pagefind/pagefind.js" {
  export function options(options: { excerptLength: number }): Promise<void>;
  export function search(query: string): Promise<{
    results: {
      data: () => Promise<{
        url: string;
        excerpt: string;
        meta: { title: string };
      }>;
    }[];
  }>;
}

declare module "*.wasm?url" {
  const url: string;
  export default url;
}

/**
 * Importing a `.wasm` file without `?url` yields a compiled module rather than
 * a URL. Workers reject `WebAssembly.instantiate()` on bytes fetched at
 * runtime, so anything that needs wasm has to import it this way.
 */
declare module "*.wasm" {
  const wasmModule: WebAssembly.Module;
  export default wasmModule;
}

declare module "*.ttf?url" {
  const url: string;
  export default url;
}

declare module "*.woff2?url" {
  const url: string;
  export default url;
}
