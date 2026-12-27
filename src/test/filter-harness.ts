import { mock } from "bun:test";

export type FilterHarnessOptions = {
  base: string;
  fixture: () => string;
  load: (version: number) => Promise<unknown>;
  /** Pattern filter removes IntersectionObserver while the module loads. */
  stashIntersectionObserver?: boolean;
};

/**
 * Shared setup for the client filter tests: reset history, install the
 * fixture, import the module with a fresh query so Bun evaluates it again,
 * and return the replaceState mock the tests assert on.
 */
export function createFilterHarness(options: FilterHarnessOptions) {
  let importId = 0;
  const originalReplaceState = history.replaceState.bind(history);

  const resetHistory = () => {
    history.replaceState = originalReplaceState;
  };

  const loadFresh = async (html: string = options.fixture(), url?: string) => {
    resetHistory();
    window.location.href = url ?? options.base;
    const rs = mock(() => {});
    history.replaceState = rs;

    const windowRecord = window as unknown as Record<string, unknown>;
    const observer = windowRecord.IntersectionObserver;
    if (options.stashIntersectionObserver) {
      delete windowRecord.IntersectionObserver;
    }

    document.body.innerHTML = html;
    importId += 1;
    try {
      await options.load(importId);
    } finally {
      if (options.stashIntersectionObserver && observer !== undefined) {
        windowRecord.IntersectionObserver = observer;
      }
    }
    return { rs };
  };

  const cleanup = () => {
    resetHistory();
    window.location.href = "about:blank";
  };

  return { loadFresh, cleanup, resetHistory };
}
