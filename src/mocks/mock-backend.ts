import type { Page, Request, Route } from '@playwright/test';

import type { ProblemDetail } from '@/api/types';

export interface MockRequestContext {
  request: Request;
  url: URL;
  params: Record<string, string>;
}

export interface MockResponse {
  status?: number;
  body?: unknown;
  headers?: Record<string, string>;
  contentType?: string;
  delayMs?: number;
}

export interface MockAbort {
  abort: 'failed' | 'aborted' | 'timedout' | 'connectionrefused';
}

export type MockReply = MockResponse | MockAbort;
export type MockHandler = (context: MockRequestContext) => MockReply | Promise<MockReply>;

interface Entry {
  method: string;
  pattern: string;
  handler: MockHandler;
}

interface Match {
  entry: Entry;
  params: Record<string, string>;
}

/**
 * A mocked backend for frontend tests. One catch-all route owns every same-origin `/api/**` call. A URL
 * predicate on the path prefix, not a glob: a glob ending in `/api` also matches Vite's `/src/api/client.ts`.
 *
 *   const mocks = new MockBackend(page);
 *   await mocks.install({ me });              // GET /api/me, so the app shell loads
 *   mocks.json('GET', '/api/notifications', []);
 *   mocks.problem('POST', '/api/requests', { status: 400, code: 'VALIDATION_FAILED' });
 *
 * An unregistered call answers 501 with code `UNMOCKED_API_ROUTE`, so a test fails for the missing mock
 * instead of silently hitting a real backend. Path patterns support `:param` segments and a trailing `**`.
 */
export class MockBackend {
  private readonly entries: Entry[] = [];
  private installed = false;

  /**
   * The API namespace only. Vite serves modules under `/src/api/`, which a glob ending in `/api` would
   * catch too, blanking the page with a 501 for `src/api/client.ts`.
   */
  private readonly isApiRequest = (url: URL): boolean =>
    url.pathname === '/api' || url.pathname.startsWith('/api/');

  constructor(private readonly page: Page) {}

  /** Registers the catch-all route and, when given, the default signed-in user. */
  async install(defaults: { me?: unknown } = {}): Promise<void> {
    if (defaults.me !== undefined) {
      this.json('GET', '/api/me', defaults.me);
    }
    if (this.installed) return;
    this.installed = true;
    await this.page.route(this.isApiRequest, (route, request) => this.handle(route, request));
  }

  json(method: string, path: string, body: unknown, init: Omit<MockResponse, 'body'> = {}): this {
    return this.on(method, path, () => ({ ...init, body }));
  }

  problem(
    method: string,
    path: string,
    problem: ProblemDetail & { status: number },
    init: Omit<MockResponse, 'body' | 'contentType'> = {}
  ): this {
    return this.on(method, path, () => ({
      ...init,
      status: problem.status,
      body: problem,
      contentType: 'application/problem+json',
    }));
  }

  abort(method: string, path: string, errorCode: MockAbort['abort'] = 'failed'): this {
    return this.on(method, path, () => ({ abort: errorCode }));
  }

  on(method: string, path: string, handler: MockHandler): this {
    this.entries.push({ method: method.toUpperCase(), pattern: path, handler });
    return this;
  }

  /** Forgets registered routes; the catch-all stays, answering 501 for everything again. */
  reset(): void {
    this.entries.length = 0;
  }

  /** Removes the catch-all, e.g. when a test wants the real backend afterwards. */
  async uninstall(): Promise<void> {
    await this.page.unroute(this.isApiRequest);
    this.installed = false;
    this.reset();
  }

  private async handle(route: Route, request: Request): Promise<void> {
    const url = new URL(request.url());
    const method = request.method().toUpperCase();
    const match = this.find(method, url.pathname);

    if (!match) {
      await route.fulfill({
        status: 501,
        contentType: 'application/problem+json',
        body: JSON.stringify({
          status: 501,
          code: 'UNMOCKED_API_ROUTE',
          title: 'Unmocked API route',
          detail: `${method} ${url.pathname} has no mock. Register it on the mocks fixture.`,
        }),
      });
      return;
    }

    const reply = await match.entry.handler({ request, url, params: match.params });
    if ('abort' in reply) {
      await route.abort(reply.abort);
      return;
    }
    if (reply.delayMs) await new Promise((resolve) => setTimeout(resolve, reply.delayMs));
    await route.fulfill(this.toFulfill(reply));
  }

  private toFulfill(reply: MockResponse): {
    status: number;
    body?: string | Buffer;
    contentType?: string;
    headers?: Record<string, string>;
  } {
    const fulfill: {
      status: number;
      body?: string | Buffer;
      contentType?: string;
      headers?: Record<string, string>;
    } = { status: reply.status ?? 200 };

    if (reply.body !== undefined) {
      fulfill.body =
        typeof reply.body === 'string' || Buffer.isBuffer(reply.body)
          ? (reply.body as string | Buffer)
          : JSON.stringify(reply.body);
      fulfill.contentType = reply.contentType ?? 'application/json';
    } else if (reply.contentType) {
      fulfill.contentType = reply.contentType;
    }
    if (reply.headers) fulfill.headers = reply.headers;

    return fulfill;
  }

  private find(method: string, pathname: string): Match | null {
    for (let index = this.entries.length - 1; index >= 0; index--) {
      const entry = this.entries[index]!;
      if (entry.method !== method) continue;
      const params = matchPath(entry.pattern, pathname);
      if (params) return { entry, params };
    }
    return null;
  }
}

/** `/api/requests/:id` matches `/api/requests/42` and returns `{ id: '42' }`. A trailing `**` matches the rest. */
const matchPath = (pattern: string, pathname: string): Record<string, string> | null => {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);
  const params: Record<string, string> = {};

  for (let index = 0; index < patternParts.length; index++) {
    const part = patternParts[index]!;
    if (part === '**') return params;
    const actual = pathParts[index];
    if (actual === undefined) return null;
    if (part.startsWith(':')) {
      params[part.slice(1)] = decodeURIComponent(actual);
    } else if (part !== actual) {
      return null;
    }
  }
  return patternParts.length === pathParts.length ? params : null;
};
