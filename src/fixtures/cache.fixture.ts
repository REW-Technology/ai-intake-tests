import { CacheManager } from '@/cache';
import { config } from '@/config';

import { expect, test as base } from './base.fixture';

export interface CacheFixtures {
  /** Auto fixture: starts static-resource caching for the test's page when `CACHE_ENABLED` is on. */
  cacheActive: void;
}

export interface CacheWorkerFixtures {
  /** One cache per worker: memory entries and routes are shared by the tests it runs. */
  cache: CacheManager;
}

/**
 * Static-resource caching for browser levels. On by default; set `CACHE_ENABLED=false` to disable it. The
 * `app`/`mocks` fixtures call `cache.enable` themselves, so the cache route is registered before any mock
 * route and never swallows API calls (non-static resource types are always continued).
 */
export const test = base.extend<CacheFixtures, CacheWorkerFixtures>({
  cache: [
    async ({}, use) => {
      const cache = new CacheManager({ enabled: config.cacheEnabled });
      await use(cache);
      await cache.disable();
    },
    { scope: 'worker' },
  ],

  cacheActive: [
    async ({ cache, page }, use) => {
      await cache.enable(page);
      await use();
    },
    { auto: true },
  ],
});

export { expect };
