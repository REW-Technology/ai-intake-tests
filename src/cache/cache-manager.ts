import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Page, Request as PlaywrightRequest, Route } from '@playwright/test';

export type ResourceType =
  'stylesheet' | 'script' | 'image' | 'font' | 'manifest' | 'media' | 'websocket' | 'other';

export interface CacheOptions {
  /** Enable/disable caching. Defaults to `false`; the fixture passes `config.cacheEnabled`. */
  enabled?: boolean;
  /** Resource types to cache. Defaults to stylesheets, scripts, images, fonts and manifests. */
  resourceTypes?: ResourceType[];
  /** Cache key prefix, to isolate entries of parallel apps or environments. */
  cacheKey?: string;
  /** Cache directory, relative to the working directory. Defaults to `.playwright-cache`. */
  cacheDir?: string;
  /** Entry lifetime in milliseconds. Defaults to 24 hours. */
  cacheTTL?: number;
  /** URL patterns mapped to local files, served instead of downloading the asset. */
  localResources?: Map<RegExp, string>;
}

interface ResolvedCacheOptions {
  enabled: boolean;
  resourceTypes: ResourceType[];
  cacheDir: string;
  cacheTTL: number;
  cacheKey: string | undefined;
  localResources: Map<RegExp, string> | undefined;
}

interface CachedResponse {
  status: number;
  headers: Record<string, string>;
  /** Base64-encoded body, so the entry can live in JSON on disk. */
  body: string;
  timestamp: number;
  url: string;
}

type RouteHandler = (route: Route) => Promise<void>;

type GlobalCacheStore = Map<string, Map<string, CachedResponse>>;

interface CleanupState {
  lastRunMs: number;
  inProgress: Promise<void> | undefined;
}

type CleanupStateStore = Map<string, CleanupState>;

const DEFAULT_CACHE_DIR = '.playwright-cache';
const DEFAULT_CACHE_TTL = 24 * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 30 * 60 * 1000;
const DAILY_FULL_CLEAR_INTERVAL_MS = 24 * 60 * 60 * 1000;

const DEFAULT_RESOURCE_TYPES: ResourceType[] = [
  'stylesheet',
  'script',
  'image',
  'font',
  'manifest',
];

/** Response headers that describe the transferred bytes; replaying them breaks a fulfilled body. */
const DROPPED_HEADERS = new Set([
  'connection',
  'content-encoding',
  'content-length',
  'keep-alive',
  'transfer-encoding',
]);

const GLOBAL_CACHE_STORE_KEY = '__aiIntakeGlobalPlaywrightCacheStore__';
const GLOBAL_CLEANUP_STATE_KEY = '__aiIntakeGlobalPlaywrightCacheCleanupState__';
const GLOBAL_DAILY_CLEAR_STATE_KEY = '__aiIntakeGlobalPlaywrightCacheDailyClearState__';

function globalState(): typeof globalThis & Record<string, unknown> {
  return globalThis as typeof globalThis & Record<string, unknown>;
}

function getGlobalCacheStore(): GlobalCacheStore {
  const state = globalState();
  if (!state[GLOBAL_CACHE_STORE_KEY]) {
    state[GLOBAL_CACHE_STORE_KEY] = new Map<string, Map<string, CachedResponse>>();
  }
  return state[GLOBAL_CACHE_STORE_KEY] as GlobalCacheStore;
}

function getOrCreateMemoryCache(namespace: string): Map<string, CachedResponse> {
  const store = getGlobalCacheStore();
  const existing = store.get(namespace);
  if (existing) return existing;

  const cache = new Map<string, CachedResponse>();
  store.set(namespace, cache);
  return cache;
}

function getCleanupStateStore(): CleanupStateStore {
  const state = globalState();
  if (!state[GLOBAL_CLEANUP_STATE_KEY]) {
    state[GLOBAL_CLEANUP_STATE_KEY] = new Map<string, CleanupState>();
  }
  return state[GLOBAL_CLEANUP_STATE_KEY] as CleanupStateStore;
}

function getDailyClearStateStore(): CleanupStateStore {
  const state = globalState();
  if (!state[GLOBAL_DAILY_CLEAR_STATE_KEY]) {
    state[GLOBAL_DAILY_CLEAR_STATE_KEY] = new Map<string, CleanupState>();
  }
  return state[GLOBAL_DAILY_CLEAR_STATE_KEY] as CleanupStateStore;
}

/** Remove all in-memory namespaces that use this cache directory (regardless of cacheKey). */
function clearMemoryForDirectory(resolvedCacheDir: string): void {
  const store = getGlobalCacheStore();
  for (const key of [...store.keys()]) {
    try {
      const parsed = JSON.parse(key) as { cacheDir: string };
      if (path.resolve(process.cwd(), parsed.cacheDir) === resolvedCacheDir) {
        store.get(key)?.clear();
        store.delete(key);
      }
    } catch {
      // A foreign key in the global store; leave it alone.
    }
  }
}

function hashKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

function isExpired(timestamp: number, ttl: number): boolean {
  return Date.now() - timestamp > ttl;
}

function sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [name, value] of Object.entries(headers)) {
    if (!DROPPED_HEADERS.has(name.toLowerCase())) result[name] = value;
  }
  return result;
}

/**
 * Caches static resources (stylesheets, scripts, images, fonts, manifests) while a Playwright page runs.
 * Entries are kept in worker memory and on disk, so parallel workers and later tests reuse one download.
 *
 * On by default; `CACHE_ENABLED=false` (or `0`) turns it off. `globalSetup` clears `.playwright-cache` at the
 * start of a cached run, so an edited local app is never served from a previous run.
 */
export class CacheManager {
  private readonly options: ResolvedCacheOptions;
  private readonly resolvedCacheDir: string;
  private readonly memoryCacheNamespace: string;
  private readonly cleanupStateKey: string;
  private readonly handlers = new Map<Page, RouteHandler>();
  private memoryCache: Map<string, CachedResponse>;

  constructor(options: CacheOptions = {}) {
    this.options = {
      enabled: options.enabled ?? false,
      resourceTypes: options.resourceTypes ?? DEFAULT_RESOURCE_TYPES,
      cacheDir: options.cacheDir ?? DEFAULT_CACHE_DIR,
      cacheTTL: options.cacheTTL ?? DEFAULT_CACHE_TTL,
      cacheKey: options.cacheKey,
      localResources: options.localResources,
    };
    this.resolvedCacheDir = path.resolve(process.cwd(), this.options.cacheDir);
    this.memoryCacheNamespace = JSON.stringify({
      cacheDir: this.options.cacheDir,
      cacheKey: this.options.cacheKey ?? '',
    });
    this.cleanupStateKey = `${this.options.cacheDir}:${this.options.cacheTTL}`;
    this.memoryCache = getOrCreateMemoryCache(this.memoryCacheNamespace);
  }

  /** Whether caching is on for this manager. */
  get enabled(): boolean {
    return this.options.enabled;
  }

  /** Start intercepting a page. Safe to call more than once for the same page. */
  async enable(page: Page): Promise<void> {
    if (!this.options.enabled || this.handlers.has(page)) return;

    await this.initCacheDir();
    await this.maybeDailyFullClear();
    await this.initCacheDir();
    await this.cleanupExpiredIfNeeded();

    const handler: RouteHandler = (route) => this.handleRoute(route);
    this.handlers.set(page, handler);
    await page.route('**/*', handler);
  }

  /** Stop intercepting the pages this manager has enabled. Memory entries are kept for the next test. */
  async disable(): Promise<void> {
    const entries = [...this.handlers.entries()];
    this.handlers.clear();

    for (const [page, handler] of entries) {
      await page.unroute('**/*', handler).catch(() => undefined);
    }
  }

  /** Drop in-memory entries for this manager. */
  clear(): void {
    this.memoryCache.clear();
  }

  /** Remove expired entries from disk. */
  async clearExpired(): Promise<void> {
    let files: string[];
    try {
      files = await fs.readdir(this.resolvedCacheDir);
    } catch {
      return;
    }

    await Promise.all(
      files
        .filter((file) => file.endsWith('.json'))
        .map(async (file) => {
          const filePath = path.join(this.resolvedCacheDir, file);
          try {
            const cached = JSON.parse(await fs.readFile(filePath, 'utf-8')) as CachedResponse;
            if (isExpired(cached.timestamp, this.options.cacheTTL)) await fs.unlink(filePath);
          } catch {
            await fs.unlink(filePath).catch(() => undefined);
          }
        })
    );
  }

  private async initCacheDir(): Promise<void> {
    await fs.mkdir(this.resolvedCacheDir, { recursive: true });
  }

  private getCacheFilePath(key: string): string {
    return path.join(this.resolvedCacheDir, `${hashKey(key)}.json`);
  }

  private async loadFromDisk(key: string): Promise<CachedResponse | null> {
    const filePath = this.getCacheFilePath(key);
    try {
      const cached = JSON.parse(await fs.readFile(filePath, 'utf-8')) as CachedResponse;
      if (!isExpired(cached.timestamp, this.options.cacheTTL)) return cached;
      await fs.unlink(filePath).catch(() => undefined);
    } catch {
      // Missing or unreadable entry: treat as a miss.
    }
    return null;
  }

  private async saveToDisk(key: string, response: CachedResponse): Promise<void> {
    const filePath = this.getCacheFilePath(key);
    const temporary = `${filePath}.${crypto.randomUUID()}.tmp`;
    try {
      await this.initCacheDir();
      await fs.writeFile(temporary, JSON.stringify(response));
      // Rename keeps readers (other workers) from seeing a half-written entry.
      await fs.rename(temporary, filePath);
    } catch {
      await fs.unlink(temporary).catch(() => undefined);
    }
  }

  private async maybeDailyFullClear(): Promise<void> {
    if (!this.options.enabled) return;

    const store = getDailyClearStateStore();
    const state = store.get(this.resolvedCacheDir) ?? { lastRunMs: 0, inProgress: undefined };
    store.set(this.resolvedCacheDir, state);

    const now = Date.now();
    // First sight of this directory starts the window without wiping, so a cache created earlier survives.
    if (state.lastRunMs === 0) {
      state.lastRunMs = now;
      return;
    }
    if (now - state.lastRunMs < DAILY_FULL_CLEAR_INTERVAL_MS) return;

    state.inProgress ??= (async () => {
      try {
        clearMemoryForDirectory(this.resolvedCacheDir);
        await fs.rm(this.resolvedCacheDir, { recursive: true, force: true });
        this.memoryCache = getOrCreateMemoryCache(this.memoryCacheNamespace);
      } catch {
        // Cache maintenance must never fail a test.
      } finally {
        state.lastRunMs = Date.now();
        state.inProgress = undefined;
      }
    })();

    await state.inProgress;
  }

  private async cleanupExpiredIfNeeded(): Promise<void> {
    const store = getCleanupStateStore();
    const state = store.get(this.cleanupStateKey) ?? { lastRunMs: 0, inProgress: undefined };
    store.set(this.cleanupStateKey, state);

    if (state.inProgress) {
      await state.inProgress;
      return;
    }
    if (Date.now() - state.lastRunMs < CLEANUP_INTERVAL_MS) return;

    state.inProgress = this.clearExpired()
      .catch(() => undefined)
      .finally(() => {
        state.lastRunMs = Date.now();
        state.inProgress = undefined;
      });

    await state.inProgress;
  }

  private getLocalResourcePath(url: string): string | undefined {
    if (!this.options.localResources) return undefined;

    for (const [pattern, localPath] of this.options.localResources) {
      if (pattern.test(url)) return path.resolve(this.getModuleDir(), localPath);
    }
    return undefined;
  }

  private getModuleDir(): string {
    return path.dirname(fileURLToPath(import.meta.url));
  }

  private async serveLocalResource(route: Route, localPath: string): Promise<boolean> {
    try {
      const body = await fs.readFile(localPath);
      await route.fulfill({
        status: 200,
        headers: {
          'content-type': contentTypeFor(localPath),
          'cache-control': 'public, max-age=31536000, immutable',
        },
        body,
      });
      return true;
    } catch {
      return false;
    }
  }

  private cacheKeyFor(request: PlaywrightRequest): string {
    const prefix = this.options.cacheKey ? `${this.options.cacheKey}:` : '';
    return `${prefix}${request.url()}`;
  }

  private async fulfillFromCache(route: Route, cached: CachedResponse): Promise<void> {
    await route.fulfill({
      status: cached.status,
      headers: cached.headers,
      body: Buffer.from(cached.body, 'base64'),
    });
  }

  private async handleRoute(route: Route): Promise<void> {
    const request = route.request();
    const resourceType = request.resourceType() as ResourceType;

    try {
      if (request.method() !== 'GET' && request.method() !== 'HEAD') {
        await route.continue();
        return;
      }
      if (!this.options.resourceTypes.includes(resourceType)) {
        await route.continue();
        return;
      }

      const localPath = this.getLocalResourcePath(request.url());
      if (localPath && (await this.serveLocalResource(route, localPath))) return;

      const key = this.cacheKeyFor(request);

      let cached = this.memoryCache.get(key);
      if (cached && isExpired(cached.timestamp, this.options.cacheTTL)) {
        this.memoryCache.delete(key);
        cached = undefined;
      }
      cached ??= (await this.loadFromDisk(key)) ?? undefined;

      if (cached) {
        this.memoryCache.set(key, cached);
        await this.fulfillFromCache(route, cached);
        return;
      }

      await route.continue();
      void this.cacheResponse(request, key);
    } catch {
      await route.continue().catch(() => undefined);
    }
  }

  private async cacheResponse(request: PlaywrightRequest, key: string): Promise<void> {
    try {
      const response = await request.response();
      if (!response) return;

      const status = response.status();
      if (status < 200 || status >= 300) return;

      const cached: CachedResponse = {
        status,
        headers: sanitizeHeaders(response.headers()),
        body: (await response.body()).toString('base64'),
        timestamp: Date.now(),
        url: request.url(),
      };

      this.memoryCache.set(key, cached);
      await this.saveToDisk(key, cached);
    } catch {
      // Caching is best-effort: never fail the request that populated it.
    }
  }
}

function contentTypeFor(filePath: string): string {
  const types: Record<string, string> = {
    '.css': 'text/css',
    '.gif': 'image/gif',
    '.jpeg': 'image/jpeg',
    '.jpg': 'image/jpeg',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
  };
  return types[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream';
}
